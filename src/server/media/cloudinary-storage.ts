import 'server-only';
import { v2 as cloudinary } from 'cloudinary';
import { z } from 'zod';
import { deliveryUrl } from '@/lib/media/delivery';
import type { MediaKind } from '@/lib/media/limits';
import {
  BLUR_TRANSFORMATION,
  FORMAT_SUFFIX,
  namedTransformations,
} from '@/lib/media/transformations';
import type { Clock } from '@/server/clock';
import type { MediaStorage, StoredResource } from '@/server/ports/media-storage';
import { buildSignedUpload, type MediaCredentials } from './signing';

const REQUEST_TIMEOUT_MS = 10_000;
const BLUR_TIMEOUT_MS = 3_000;
const BLUR_MAX_BYTES = 4_096;
const PAGE_SIZE = 500;

const resourceSchema = z.object({
  public_id: z.string(),
  asset_id: z.string().optional(),
  resource_type: z.string(),
  type: z.string(),
  version: z.number().int(),
  format: z.string().default(''),
  bytes: z.number().int(),
  width: z.number().int().optional(),
  height: z.number().int().optional(),
  duration: z.number().optional(),
  etag: z.string().optional(),
  created_at: z.string(),
});

const pageSchema = z.object({
  resources: z.array(resourceSchema),
  next_cursor: z.string().optional(),
});

const meter = z.object({ usage: z.number().optional(), limit: z.number().optional() }).optional();

const usageSchema = z.object({
  plan: z.string().default('tidak diketahui'),
  credits: z
    .object({
      usage: z.number().optional(),
      limit: z.number().optional(),
      used_percent: z.number().optional(),
    })
    .optional(),
  storage: meter,
  bandwidth: meter,
  transformations: meter,
});

const failureSchema = z.object({
  error: z.object({ http_code: z.number().optional(), message: z.string().optional() }),
});

const updateTransformation = cloudinary.api.update_transformation as unknown as (
  name: string,
  updates: { allowed_for_strict: boolean },
  options: object,
) => Promise<unknown>;

export class MediaStorageError extends Error {
  readonly status: number | undefined;

  constructor(operation: string, status: number | undefined, message: string) {
    super(`Cloudinary ${operation} gagal (${status ?? 'tanpa kode'}): ${message}`);
    this.name = 'MediaStorageError';
    this.status = status;
  }
}

function toStorageError(operation: string, error: unknown): MediaStorageError {
  const parsed = failureSchema.safeParse(error);
  if (parsed.success) {
    return new MediaStorageError(
      operation,
      parsed.data.error.http_code,
      parsed.data.error.message ?? 'tanpa pesan',
    );
  }
  const message = error instanceof Error ? error.message : 'galat tidak dikenal';
  return new MediaStorageError(operation, undefined, message);
}

function toResource(raw: z.output<typeof resourceSchema>): StoredResource {
  return {
    publicId: raw.public_id,
    assetId: raw.asset_id ?? null,
    resourceType: raw.resource_type,
    deliveryType: raw.type,
    version: raw.version,
    format: raw.format,
    bytes: raw.bytes,
    width: raw.width ?? null,
    height: raw.height ?? null,
    durationSeconds: raw.duration ?? null,
    etag: raw.etag ?? null,
    createdAt: new Date(raw.created_at),
  };
}

export function createCloudinaryStorage(credentials: MediaCredentials, clock: Clock): MediaStorage {
  const options = {
    cloud_name: credentials.cloudName,
    api_key: credentials.apiKey,
    api_secret: credentials.apiSecret,
    secure: true,
    timeout: REQUEST_TIMEOUT_MS,
  };

  async function call(operation: string, run: () => Promise<unknown>): Promise<unknown> {
    try {
      return await run();
    } catch (error) {
      throw toStorageError(operation, error);
    }
  }

  async function allowStrict(transformation: string): Promise<boolean> {
    try {
      await call('update_transformation', () =>
        updateTransformation(transformation, { allowed_for_strict: true }, options),
      );
      return true;
    } catch (error) {
      if (error instanceof MediaStorageError && error.status === 404) return false;
      throw error;
    }
  }

  async function exists(name: string): Promise<boolean> {
    try {
      await call('transformation', () => cloudinary.api.transformation(name, options));
      return true;
    } catch (error) {
      if (error instanceof MediaStorageError && error.status === 404) return false;
      throw error;
    }
  }

  return {
    driver: 'cloudinary',

    signUpload: (request) =>
      buildSignedUpload(
        request,
        credentials,
        `https://api.cloudinary.com/v1_1/${credentials.cloudName}/${request.kind}/upload`,
        clock.now(),
      ),

    getResource: async (publicId, kind) => {
      try {
        const raw = await call('resource', () =>
          cloudinary.api.resource(publicId, { ...options, resource_type: kind, type: 'upload' }),
        );
        return toResource(resourceSchema.parse(raw));
      } catch (error) {
        if (error instanceof MediaStorageError && error.status === 404) return undefined;
        throw error;
      }
    },

    destroy: async (publicId, kind) => {
      const raw = await call('destroy', () =>
        cloudinary.uploader.destroy(publicId, {
          ...options,
          resource_type: kind,
          type: 'upload',
          invalidate: true,
        }),
      );
      const { result } = z.object({ result: z.string() }).parse(raw);
      if (result === 'ok') return 'deleted';
      if (result === 'not found') return 'missing';
      throw new MediaStorageError('destroy', undefined, result);
    },

    listByPrefix: async (prefix: string, kind: MediaKind, cursor) => {
      const raw = await call('resources', () =>
        cloudinary.api.resources({
          ...options,
          resource_type: kind,
          type: 'upload',
          prefix,
          max_results: PAGE_SIZE,
          ...(cursor === null ? {} : { next_cursor: cursor }),
        }),
      );
      const page = pageSchema.parse(raw);
      return { resources: page.resources.map(toResource), nextCursor: page.next_cursor ?? null };
    },

    usage: async () => {
      const report = usageSchema.parse(await call('usage', () => cloudinary.api.usage(options)));
      const { credits } = report;
      return {
        plan: report.plan,
        usedPercent: credits?.used_percent ?? null,
        credits:
          credits?.usage === undefined
            ? null
            : { used: credits.usage, limit: credits.limit ?? null },
        storageBytes: report.storage?.usage ?? null,
        bandwidthBytes: report.bandwidth?.usage ?? null,
        transformations: report.transformations?.usage ?? null,
      };
    },

    fetchBlur: async (publicId, version) => {
      const url = deliveryUrl(credentials.cloudName, { publicId, version }, BLUR_TRANSFORMATION);
      try {
        const response = await fetch(url, {
          headers: { Accept: 'image/webp' },
          signal: AbortSignal.timeout(BLUR_TIMEOUT_MS),
          redirect: 'error',
        });
        const type = response.headers.get('content-type') ?? '';
        if (!response.ok || !/^image\/(?:webp|jpeg|png|avif)$/.test(type)) return null;
        const bytes = Buffer.from(await response.arrayBuffer());
        return bytes.length === 0 || bytes.length > BLUR_MAX_BYTES
          ? null
          : `data:${type};base64,${bytes.toString('base64')}`;
      } catch {
        return null;
      }
    },

    syncTransformations: async () => {
      const synced: string[] = [];
      const pending: string[] = [];
      for (const { name, definition } of namedTransformations) {
        if (!(await exists(name))) {
          await call('create_transformation', () =>
            cloudinary.api.create_transformation(name, definition, options),
          );
        }
        const base = await allowStrict(name);
        const chain = await allowStrict(`t_${name}/${FORMAT_SUFFIX}`);
        (base && chain ? synced : pending).push(name);
      }
      return { synced, pending };
    },
  };
}
