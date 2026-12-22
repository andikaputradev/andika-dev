import { randomBytes } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { pngFile } from '../../e2e/support/image';
import { loadLocalEnv } from '../../scripts/lib/load-env';
import { readMediaEnv, type MediaScriptConfig } from '../../scripts/lib/media-env';
import { deliveryUrl } from '../../src/lib/media/delivery';
import { mediaEnvironment } from '../../src/lib/media/environment';
import { assertPublicIdInEnv, buildPublicId, namespacePrefix } from '../../src/lib/media/public-id';
import { namedTransformations } from '../../src/lib/media/transformations';
import { systemClock } from '../../src/server/clock';
import { createCloudinaryStorage } from '../../src/server/media/cloudinary-storage';
import type { MediaStorage, SignedUpload } from '../../src/server/ports/media-storage';

loadLocalEnv();

const run = randomBytes(4).toString('hex');
const image = pngFile('uji-kontrak.png', 90, 640, 336);
let config: MediaScriptConfig;
let storage: MediaStorage;
let ready = false;
let publicId: string;

function ticket(id: string, allowedFormats: readonly string[] = ['png']): SignedUpload {
  const namespace = { root: config.root, env: 'staging' } as const;
  assertPublicIdInEnv(id, namespace);
  return storage.signUpload({
    publicId: id,
    kind: 'image',
    displayName: 'Uji kontrak',
    assetFolder: `${namespacePrefix(namespace)}umum`,
    allowedFormats,
  });
}

async function send(signed: SignedUpload, file: Buffer = image.buffer): Promise<Response> {
  const body = new FormData();
  for (const [key, value] of Object.entries(signed.params)) body.append(key, value);
  body.append('api_key', signed.apiKey);
  body.append('signature', signed.signature);
  body.append('file', new Blob([new Uint8Array(file)], { type: 'image/png' }), image.name);
  return fetch(signed.uploadUrl, { method: 'POST', body, signal: AbortSignal.timeout(20_000) });
}

beforeAll(() => {
  if (process.env.CLOUDINARY_LIVE !== '1') {
    throw new Error('Setel CLOUDINARY_LIVE=1 untuk menyatakan uji ini memakai akun nyata.');
  }
  if (mediaEnvironment(process.env.VERCEL_ENV) === 'production') {
    throw new Error('Uji kontrak dilarang berjalan pada lingkungan produksi.');
  }
  config = readMediaEnv(process.env);
  storage = createCloudinaryStorage(config, systemClock);
  publicId = buildPublicId({ root: config.root, env: 'staging' }, 'umum', 'uji-kontrak', run);
  ready = true;
});

afterAll(async () => {
  if (ready) await storage.destroy(publicId, 'image');
});

describe('kontrak Cloudinary', () => {
  it('menolak tanda tangan yang diubah', async () => {
    const signed = ticket(publicId);
    const response = await send({
      ...signed,
      params: { ...signed.params, public_id: `${publicId}-lain` },
    });
    expect(response.status).toBe(401);
  });

  it('menolak format di luar daftar yang ditandatangani', async () => {
    expect((await send(ticket(publicId, ['jpg']))).status).toBe(400);
  });

  it('menerima unggahan bertanda tangan dan melaporkan metadata sebenarnya', async () => {
    const response = await send(ticket(publicId));
    expect(response.status).toBe(200);
    expect(await storage.getResource(publicId, 'image')).toMatchObject({
      publicId,
      resourceType: 'image',
      deliveryType: 'upload',
      format: 'png',
      width: 640,
      height: 336,
      bytes: image.buffer.length,
    });
  });

  it('tidak menimpa aset yang sudah ada', async () => {
    const before = await storage.getResource(publicId, 'image');
    await send(ticket(publicId), pngFile('lain.png', 200, 320, 168).buffer);
    const after = await storage.getResource(publicId, 'image');
    expect(after).toMatchObject({ version: before?.version, width: 640 });
  });

  it('mendaftarkan dan mengirim setiap transformasi bernama', async () => {
    await storage.syncTransformations();
    const asset = await storage.getResource(publicId, 'image');
    if (asset === undefined) throw new Error('aset uji hilang');
    const failures: string[] = [];
    await Promise.all(
      namedTransformations.map(async ({ name }) => {
        const response = await fetch(deliveryUrl(config.cloudName, asset, name), {
          headers: { Accept: 'image/avif,image/webp,*/*' },
          signal: AbortSignal.timeout(20_000),
        });
        const type = response.headers.get('content-type') ?? '';
        if (!response.ok || !type.startsWith('image/'))
          failures.push(`${name}: ${response.status}`);
      }),
    );
    expect(failures).toEqual([]);
    expect((await storage.syncTransformations()).pending).toEqual([]);
  });

  it('melaporkan apakah transformasi bebas sudah ditolak', async () => {
    const asset = await storage.getResource(publicId, 'image');
    if (asset === undefined) throw new Error('aset uji hilang');
    const width = 100 + Math.floor(Math.random() * 400);
    const url = `https://res.cloudinary.com/${config.cloudName}/image/upload/w_${width}/v${asset.version}/${publicId}.png`;
    const { status } = await fetch(url, { signal: AbortSignal.timeout(20_000) });
    console.log(
      status === 401
        ? 'Strict Transformations aktif: transformasi bebas ditolak (401).'
        : `Strict Transformations BELUM aktif: transformasi bebas dijawab ${status}.`,
    );
    expect([200, 401]).toContain(status);
  });

  it('menghasilkan blur kecil, daftar per awalan, dan laporan pemakaian', async () => {
    const asset = await storage.getResource(publicId, 'image');
    expect(await storage.fetchBlur(publicId, asset?.version ?? 0)).toMatch(/^data:image\//);
    const page = await storage.listByPrefix(publicId, 'image', null);
    expect(page.resources.map((item) => item.publicId)).toEqual([publicId]);
    const usage = await storage.usage();
    console.log(`Paket ${usage.plan}, terpakai ${usage.usedPercent ?? 'tidak dilaporkan'} persen.`);
    expect(usage.plan).not.toBe('');
  });

  it('menghapus aset dan melaporkan aset yang sudah tidak ada', async () => {
    expect(await storage.destroy(publicId, 'image')).toBe('deleted');
    expect(await storage.destroy(publicId, 'image')).toBe('missing');
    expect(await storage.getResource(publicId, 'image')).toBeUndefined();
  });
});
