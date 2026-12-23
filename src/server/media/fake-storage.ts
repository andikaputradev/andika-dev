import 'server-only';
import { createHash, timingSafeEqual } from 'node:crypto';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { z } from 'zod';
import { mediaLimits } from '@/lib/media/limits';
import { namedTransformations } from '@/lib/media/transformations';
import type { Clock } from '@/server/clock';
import type { MediaStorage, StoredResource } from '@/server/ports/media-storage';
import { readImageSize } from './image-size';
import { buildSignedUpload, signParams, type MediaCredentials } from './signing';

const BLUR_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const storedSchema = z.object({
  publicId: z.string(),
  assetId: z.string().nullable(),
  resourceType: z.string(),
  deliveryType: z.string(),
  version: z.number(),
  format: z.string(),
  bytes: z.number(),
  width: z.number().nullable(),
  height: z.number().nullable(),
  durationSeconds: z.number().nullable(),
  etag: z.string().nullable(),
  createdAt: z.coerce.date(),
});

interface FakeUpload {
  params: Record<string, string>;
  apiKey: string;
  signature: string;
  file: Buffer;
}

type FakeUploadResult =
  { ok: true; resource: StoredResource } | { ok: false; status: number; message: string };

export interface FakeMediaStorage extends MediaStorage {
  acceptUpload: (upload: FakeUpload) => Promise<FakeUploadResult>;
  readFile: (publicId: string) => Promise<{ bytes: Buffer; type: string } | undefined>;
}

function assertFakeAllowed(deployed: boolean): void {
  if (deployed) {
    throw new Error('Penyimpanan media palsu dilarang pada preview dan produksi');
  }
}

function sameSignature(expected: string, received: string): boolean {
  const a = createHash('sha256').update(expected).digest();
  const b = createHash('sha256').update(received).digest();
  return timingSafeEqual(a, b);
}

export function createFakeStorage(
  credentials: MediaCredentials,
  clock: Clock,
  options: { deployed: boolean; directory?: string },
): FakeMediaStorage {
  assertFakeAllowed(options.deployed);
  const directory = options.directory ?? join(tmpdir(), 'andikadev-media-palsu');

  const keyOf = (publicId: string) => createHash('sha256').update(publicId).digest('hex');
  const metaPath = (publicId: string) => join(directory, `${keyOf(publicId)}.json`);
  const dataPath = (publicId: string) => join(directory, `${keyOf(publicId)}.bin`);

  async function readMeta(path: string): Promise<StoredResource | undefined> {
    try {
      return storedSchema.parse(JSON.parse(await readFile(path, 'utf8')));
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return undefined;
      throw error;
    }
  }

  async function allMeta(): Promise<StoredResource[]> {
    await mkdir(directory, { recursive: true });
    const names = (await readdir(/* turbopackIgnore: true */ directory))
      .filter((name) => name.endsWith('.json'))
      .sort();
    const items = await Promise.all(names.map((name) => readMeta(join(directory, name))));
    return items.filter((item) => item !== undefined);
  }

  return {
    driver: 'fake',

    signUpload: (request) =>
      buildSignedUpload(request, credentials, '/api/test/media-upload', clock.now()),

    acceptUpload: async ({ params, apiKey, signature, file }) => {
      if (
        apiKey !== credentials.apiKey ||
        !sameSignature(signParams(params, credentials), signature)
      ) {
        return { ok: false, status: 401, message: 'Tanda tangan unggahan tidak cocok' };
      }
      const publicId = params['public_id'] ?? '';
      const size = readImageSize(file);
      if (publicId === '' || size === undefined) {
        return { ok: false, status: 400, message: 'Penyimpanan palsu hanya menerima PNG dan JPEG' };
      }
      if (file.length > mediaLimits.image.maxBytes) {
        return { ok: false, status: 400, message: 'Berkas terlalu besar' };
      }
      if (!(params['allowed_formats'] ?? '').split(',').includes(size.format)) {
        return { ok: false, status: 400, message: 'Format tidak diizinkan' };
      }
      if ((await readMeta(metaPath(publicId))) !== undefined) {
        return { ok: false, status: 400, message: 'public_id sudah dipakai' };
      }
      const now = clock.now();
      const resource: StoredResource = {
        publicId,
        assetId: keyOf(publicId).slice(0, 32),
        resourceType: 'image',
        deliveryType: 'upload',
        version: Math.floor(now.getTime() / 1000),
        format: size.format,
        bytes: file.length,
        width: size.width,
        height: size.height,
        durationSeconds: null,
        etag: createHash('md5').update(file).digest('hex'),
        createdAt: now,
      };
      await mkdir(directory, { recursive: true });
      await writeFile(dataPath(publicId), file);
      await writeFile(metaPath(publicId), JSON.stringify(resource));
      return { ok: true, resource };
    },

    readFile: async (publicId) => {
      const meta = await readMeta(metaPath(publicId));
      if (meta === undefined) return undefined;
      return {
        bytes: await readFile(dataPath(publicId)),
        type: meta.format === 'png' ? 'image/png' : 'image/jpeg',
      };
    },

    getResource: (publicId) => readMeta(metaPath(publicId)),

    destroy: async (publicId) => {
      if ((await readMeta(metaPath(publicId))) === undefined) return 'missing';
      await rm(metaPath(publicId), { force: true });
      await rm(dataPath(publicId), { force: true });
      return 'deleted';
    },

    listByPrefix: async (prefix, kind) => ({
      resources: (await allMeta()).filter(
        (item) => item.publicId.startsWith(prefix) && item.resourceType === kind,
      ),
      nextCursor: null,
    }),

    usage: async () => {
      const items = await allMeta();
      const bytes = items.reduce((sum, item) => sum + item.bytes, 0);
      return {
        plan: 'Palsu (lokal)',
        usedPercent: Math.round((bytes / 1_000_000_000) * 10_000) / 100,
        credits: null,
        storageBytes: bytes,
        bandwidthBytes: null,
        transformations: null,
      };
    },

    fetchBlur: () => Promise.resolve(BLUR_PIXEL),

    syncTransformations: () =>
      Promise.resolve({ synced: namedTransformations.map((item) => item.name), pending: [] }),
  };
}
