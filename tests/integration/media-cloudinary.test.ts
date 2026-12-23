import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import type { Pool } from 'pg';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { DatabaseHandle } from '../../src/server/db/database';
import { ConflictError, ValidationError } from '../../src/server/errors';
import { createCloudinaryStorage } from '../../src/server/media/cloudinary-storage';
import { createTestApp, owner, type TestApp } from './app';
import { migratedDatabase } from './helpers';

const cloudName = 'akun-uji';
const api = `https://api.cloudinary.com/v1_1/${cloudName}`;
const server = setupServer();

let handle: DatabaseHandle;
let pool: Pool;
let app: TestApp;
let destroyed: string[];

beforeAll(async () => {
  handle = await migratedDatabase();
  pool = handle.pool;
  server.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(async () => {
  server.close();
  await handle.close();
});

beforeEach(async () => {
  await pool.query(
    'truncate table media_usages, media, media_upload_intents restart identity cascade',
  );
  destroyed = [];
  app = createTestApp(handle, {
    wrapStorage: (fake) => ({
      ...fake,
      ...createCloudinaryStorage(
        { cloudName, apiKey: '123456789012345', apiSecret: 'rahasia-uji-integrasi' },
        { now: () => new Date('2026-12-01T03:00:00.000Z') },
      ),
    }),
  });
  server.use(
    http.post(`${api}/image/destroy`, async ({ request }) => {
      const publicId = (await request.formData()).get('public_id');
      if (typeof publicId === 'string') destroyed.push(publicId);
      return HttpResponse.json({ result: 'ok' });
    }),
    http.get(
      `https://res.cloudinary.com/${cloudName}/*`,
      () =>
        new HttpResponse(new Uint8Array([1, 2, 3]), { headers: { 'content-type': 'image/webp' } }),
    ),
  );
});

async function ticket() {
  return app.services.media.createUploadIntent(owner, {
    kind: 'image',
    entity: 'artikel',
    fileName: 'Foto Kantor.png',
    bytes: 2048,
    format: 'png',
  });
}

function answer(publicId: string, patch: object = {}) {
  server.use(
    http.get(`${api}/resources/image/upload/*`, () =>
      HttpResponse.json({
        public_id: publicId,
        asset_id: 'aset-1',
        resource_type: 'image',
        type: 'upload',
        version: 1764558000,
        format: 'png',
        bytes: 2048,
        width: 1200,
        height: 800,
        etag: 'abc',
        created_at: '2026-12-01T03:00:00Z',
        ...patch,
      }),
    ),
  );
}

const register = (issued: { intentId: string; publicId: string }) =>
  app.services.media.register(owner, {
    intentId: issued.intentId,
    publicId: issued.publicId,
    altText: 'Foto ruang kerja',
    isDecorative: false,
    caption: null,
    credit: null,
  });

async function state() {
  const intents = await pool.query<{ status: string }>('select status from media_upload_intents');
  const media = await pool.query('select id from media');
  return { intent: intents.rows[0]?.status, media: media.rowCount };
}

describe('registrasi terhadap Admin API Cloudinary', () => {
  it('menyimpan metadata dari Admin API, bukan dari peramban', async () => {
    const issued = await ticket();
    answer(issued.publicId);
    expect(await register(issued)).toMatchObject({
      publicId: issued.publicId,
      cldVersion: 1764558000,
      width: 1200,
      height: 800,
      bytes: 2048,
      blurDataUrl: 'data:image/webp;base64,AQID',
    });
    expect(await state()).toEqual({ intent: 'consumed', media: 1 });
    expect(destroyed).toEqual([]);
  });

  it.each([
    ['folder salah', { public_id: 'andikadev/production/artikel/foto-kantor-abc123' }],
    ['format terlarang', { format: 'gif' }],
    ['ukuran berlebih', { bytes: 10_000_001 }],
    ['dimensi berlebih', { width: 6001 }],
    ['jenis pengiriman lain', { type: 'authenticated' }],
    ['jenis sumber daya lain', { resource_type: 'raw' }],
  ])('menolak dan menghancurkan aset: %s', async (_name, patch) => {
    const issued = await ticket();
    answer(issued.publicId, patch);
    await expect(register(issued)).rejects.toBeInstanceOf(ValidationError);
    expect(destroyed).toEqual([issued.publicId]);
    expect(await state()).toEqual({ intent: 'failed', media: 0 });
  });

  it('tidak menyentuh aset ketika niat berada di luar awalan lingkungan aktif', async () => {
    const issued = await ticket();
    const foreign = issued.publicId.replace('/local/', '/production/');
    await pool.query('update media_upload_intents set public_id = $1', [foreign]);
    answer(foreign);
    await expect(register({ ...issued, publicId: foreign })).rejects.toThrow();
    expect(destroyed).toEqual([]);
    expect(await state()).toEqual({ intent: 'issued', media: 0 });
  });

  it('membiarkan niat dapat dicoba lagi saat berkas belum tiba atau Cloudinary gangguan', async () => {
    const issued = await ticket();
    const fail = (status: number) => {
      server.use(
        http.get(`${api}/resources/image/upload/*`, () =>
          HttpResponse.json({ error: { message: 'gagal' } }, { status }),
        ),
      );
    };
    fail(404);
    await expect(register(issued)).rejects.toBeInstanceOf(ConflictError);
    fail(500);
    await expect(register(issued)).rejects.toMatchObject({ name: 'MediaStorageError' });
    expect(await state()).toEqual({ intent: 'issued', media: 0 });
    answer(issued.publicId);
    await register(issued);
    expect(await state()).toEqual({ intent: 'consumed', media: 1 });
  });
});
