import { createHash } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { namedTransformations } from '@/lib/media/transformations';
import type { AppConfig } from '@/server/config';
import type { MediaStorage } from '@/server/ports/media-storage';
import { MediaStorageError } from './cloudinary-storage';
import { asFakeStorage, createMediaStorage } from './create-storage';
import { createFakeStorage } from './fake-storage';
import { readImageSize } from './image-size';

const media: AppConfig['media'] = {
  driver: 'cloudinary',
  namespace: { root: 'andikadev', env: 'local' },
  cloudName: 'akun-uji',
  apiKey: '123456789012345',
  apiSecret: 'rahasia-uji-kontrak',
  videoEnabled: false,
  uploadsEnabled: true,
};
const clock = { now: () => new Date('2026-12-01T00:00:00.000Z') };
const api = 'https://api.cloudinary.com/v1_1/akun-uji';
const publicId = 'andikadev/local/umum/contoh-abc123';
const resource = {
  public_id: publicId,
  asset_id: 'a1',
  resource_type: 'image',
  type: 'upload',
  version: 12,
  format: 'png',
  bytes: 1234,
  width: 100,
  height: 50,
  created_at: '2026-12-01T00:00:00Z',
};

const server = setupServer();
beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => {
  server.close();
});

const storage: MediaStorage = createMediaStorage({ media, deployed: true }, clock);

describe('adaptor Cloudinary', () => {
  it('menandatangani parameter dengan SHA-256 tanpa membocorkan rahasia', () => {
    const upload = storage.signUpload({
      publicId,
      kind: 'image',
      displayName: 'Contoh & lain',
      assetFolder: 'andikadev/local/umum',
      allowedFormats: ['jpg', 'png'],
    });
    const { display_name: name, ...rest } = upload.params;
    expect(name).toBe('Contoh & lain');
    const text = Object.entries({ ...rest, display_name: 'Contoh %26 lain' })
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');
    expect(upload.signature).toBe(
      createHash('sha256').update(`${text}${media.apiSecret}`).digest('hex'),
    );
    expect(upload.uploadUrl).toBe(`${api}/image/upload`);
    expect(JSON.stringify(upload)).not.toContain(media.apiSecret);
  });

  it('membaca sumber daya dan memetakan 404 menjadi kosong', async () => {
    server.use(
      http.get(`${api}/resources/image/upload/*`, ({ request }) => {
        expect(request.headers.get('authorization')).toMatch(/^Basic /);
        return HttpResponse.json(resource);
      }),
    );
    expect(await storage.getResource(publicId, 'image')).toMatchObject({ width: 100, version: 12 });
    server.use(
      http.get(`${api}/resources/image/upload/*`, () =>
        HttpResponse.json({ error: { message: 'Resource not found' } }, { status: 404 }),
      ),
    );
    expect(await storage.getResource(publicId, 'image')).toBeUndefined();
  });

  it.each([401, 420, 500])('mengubah status %i menjadi galat bertipe', async (status) => {
    server.use(
      http.get(`${api}/resources/image/upload/*`, () =>
        HttpResponse.json({ error: { message: 'gagal' } }, { status }),
      ),
    );
    await expect(storage.getResource(publicId, 'image')).rejects.toMatchObject({
      name: 'MediaStorageError',
      status,
    });
  });

  it('menolak tanggapan dengan bentuk tak terduga', async () => {
    server.use(
      http.get(`${api}/resources/image/upload/*`, () => HttpResponse.json({ public_id: 1 })),
    );
    await expect(storage.getResource(publicId, 'image')).rejects.toThrow();
  });

  it('menghapus dengan invalidasi dan membedakan aset yang sudah hilang', async () => {
    const bodies: string[] = [];
    let result = 'ok';
    server.use(
      http.post(`${api}/image/destroy`, async ({ request }) => {
        bodies.push(await request.text());
        return HttpResponse.json({ result });
      }),
    );
    expect(await storage.destroy(publicId, 'image')).toBe('deleted');
    result = 'not found';
    expect(await storage.destroy(publicId, 'image')).toBe('missing');
    result = 'error';
    await expect(storage.destroy(publicId, 'image')).rejects.toBeInstanceOf(MediaStorageError);
    expect(bodies[0]).toContain('invalidate');
  });

  it('menelusuri halaman dengan kursor', async () => {
    server.use(
      http.get(`${api}/resources/image/upload`, ({ request }) => {
        const query = new URL(request.url).searchParams;
        expect(query.get('prefix')).toBe('andikadev/local/');
        return HttpResponse.json(
          query.get('next_cursor') === 'dua'
            ? { resources: [] }
            : { resources: [resource], next_cursor: 'dua' },
        );
      }),
    );
    const first = await storage.listByPrefix('andikadev/local/', 'image', null);
    expect(first).toMatchObject({ nextCursor: 'dua', resources: [{ publicId }] });
    expect(await storage.listByPrefix('andikadev/local/', 'image', 'dua')).toEqual({
      resources: [],
      nextCursor: null,
    });
  });

  it('membaca pemakaian walau sebagian bidang tidak ada', async () => {
    server.use(
      http.get(`${api}/usage`, () =>
        HttpResponse.json({ plan: 'Free', credits: { usage: 5, limit: 25, used_percent: 20 } }),
      ),
    );
    expect(await storage.usage()).toMatchObject({
      plan: 'Free',
      usedPercent: 20,
      credits: { used: 5, limit: 25 },
      storageBytes: null,
    });
  });

  it('mengambil pratinjau buram dengan batas tipe dan ukuran', async () => {
    const url = 'https://res.cloudinary.com/akun-uji/*';
    const respond = (body: Uint8Array<ArrayBuffer>, type: string) => {
      server.use(
        http.get(url, () => new HttpResponse(body, { headers: { 'content-type': type } })),
      );
    };
    respond(new Uint8Array([1, 2, 3]), 'image/webp');
    expect(await storage.fetchBlur(publicId, 1)).toBe('data:image/webp;base64,AQID');
    respond(new Uint8Array(5000), 'image/webp');
    expect(await storage.fetchBlur(publicId, 1)).toBeNull();
    respond(new Uint8Array([1]), 'text/html');
    expect(await storage.fetchBlur(publicId, 1)).toBeNull();
    server.use(http.get(url, () => HttpResponse.error()));
    expect(await storage.fetchBlur(publicId, 1)).toBeNull();
  });

  it('menyelaraskan transformasi secara idempoten', async () => {
    const created: string[] = [];
    const known = new Set<string>();
    server.use(
      http.get(`${api}/transformations`, ({ request }) => {
        const name = new URL(request.url).searchParams.get('transformation') ?? '';
        return known.has(name)
          ? HttpResponse.json({ name })
          : HttpResponse.json({ error: { message: 'tidak ada' } }, { status: 404 });
      }),
      http.post(`${api}/transformations`, async ({ request }) => {
        const name = new URLSearchParams(await request.text()).get('name') ?? '';
        known.add(name);
        created.push(name);
        return HttpResponse.json({ message: 'created' });
      }),
      http.put(`${api}/transformations`, () => HttpResponse.json({ message: 'updated' })),
    );
    const report = await storage.syncTransformations();
    expect(report.synced).toHaveLength(namedTransformations.length);
    expect(created).toHaveLength(namedTransformations.length);
    await storage.syncTransformations();
    expect(created).toHaveLength(namedTransformations.length);
  });
});

describe('penyimpanan palsu', () => {
  it('tidak dapat dibuat pada preview atau produksi', () => {
    expect(() =>
      createMediaStorage({ media: { ...media, driver: 'fake' }, deployed: true }, clock),
    ).toThrow('dilarang');
    expect(asFakeStorage(storage)).toBeUndefined();
  });

  it('menolak tanda tangan keliru, berkas bukan gambar, dan unggahan ganda', async () => {
    const fake = createFakeStorage(media, clock, {
      deployed: false,
      directory: mkdtempSync(join(tmpdir(), 'andikadev-uji-')),
    });
    const ticket = fake.signUpload({
      publicId,
      kind: 'image',
      displayName: 'a',
      assetFolder: 'andikadev/local/umum',
      allowedFormats: ['png'],
    });
    const file = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]),
      Buffer.from('IHDR'),
      Buffer.from([0, 0, 0, 9, 0, 0, 0, 5, 8, 2, 0, 0, 0]),
    ]);
    const upload = { ...ticket, file };
    expect(await fake.acceptUpload({ ...upload, signature: '0'.repeat(64) })).toMatchObject({
      status: 401,
    });
    expect(
      await fake.acceptUpload({ ...upload, params: { ...ticket.params, overwrite: 'true' } }),
    ).toMatchObject({ status: 401 });
    expect(await fake.acceptUpload({ ...upload, file: Buffer.from('<svg/>') })).toMatchObject({
      status: 400,
    });
    expect(await fake.acceptUpload(upload)).toMatchObject({ resource: { width: 9, height: 5 } });
    expect(await fake.acceptUpload(upload)).toMatchObject({ status: 400 });
    expect((await fake.readFile(publicId))?.type).toBe('image/png');
    expect((await fake.usage()).storageBytes).toBe(file.length);
    expect(await fake.destroy(publicId, 'image')).toBe('deleted');
    expect(await fake.destroy(publicId, 'image')).toBe('missing');
    expect(await fake.readFile(publicId)).toBeUndefined();
  });
});

describe('pembaca dimensi', () => {
  it('membaca JPEG dan menolak data terpotong', () => {
    const jpeg = Buffer.from([
      0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 17, 8, 0, 20, 0, 30, 3, 0, 0, 0,
    ]);
    expect(readImageSize(jpeg)).toEqual({ format: 'jpg', width: 30, height: 20 });
    expect(readImageSize(Buffer.from([0xff, 0xd8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]))).toBeUndefined();
    expect(readImageSize(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))).toBeUndefined();
    expect(readImageSize(Buffer.from('GIF89a'))).toBeUndefined();
  });
});
