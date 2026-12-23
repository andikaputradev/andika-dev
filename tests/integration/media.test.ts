import type { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { emptyProduct } from '../../src/features/products/schemas';
import type { DatabaseHandle } from '../../src/server/db/database';
import { ConflictError, NotFoundError, ValidationError } from '../../src/server/errors';
import type { FakeMediaStorage } from '../../src/server/media/fake-storage';
import { createTestApp, owner, pngHeader, uploadImage, type TestApp } from './app';
import { migratedDatabase } from './helpers';

let handle: DatabaseHandle;
let pool: Pool;
let app: TestApp;

const DAY = 86_400_000;

beforeAll(async () => {
  handle = await migratedDatabase();
  pool = handle.pool;
});

afterAll(async () => {
  await handle.close();
});

beforeEach(async () => {
  await pool.query(
    'truncate table media_usages, products, media, media_upload_intents, job_runs restart identity cascade',
  );
  app = createTestApp(handle);
});

async function ticketFor(target: TestApp, file: Buffer) {
  return target.services.media.createUploadIntent(owner, {
    kind: 'image',
    entity: 'artikel',
    fileName: 'Foto Kantor.png',
    bytes: file.length,
    format: 'png',
  });
}

const description = {
  altText: 'Foto ruang kerja',
  isDecorative: false,
  caption: null,
  credit: null,
};

async function intentStatus(): Promise<string | undefined> {
  const result = await pool.query<{ status: string }>('select status from media_upload_intents');
  return result.rows[0]?.status;
}

describe('niat unggah', () => {
  it('menerbitkan parameter bertanda tangan pada awalan lingkungan aktif', async () => {
    const ticket = await ticketFor(app, pngHeader(100, 100));
    expect(ticket.publicId).toMatch(/^andikadev\/local\/artikel\/foto-kantor-[A-Za-z0-9_-]{6}$/);
    expect(ticket.params).toMatchObject({
      allowed_formats: 'jpg,jpeg,png,webp,avif',
      asset_folder: 'andikadev/local/artikel',
      display_name: 'Foto Kantor',
      overwrite: 'false',
      public_id: ticket.publicId,
      type: 'upload',
    });
    expect(ticket.signature).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(ticket)).not.toContain('uji-integrasi-api-secret');
  });

  it('menolak format, ukuran, dan video yang tidak diizinkan', async () => {
    const attempt = (patch: object) =>
      app.services.media.createUploadIntent(owner, {
        kind: 'image',
        entity: 'umum',
        fileName: 'a.svg',
        bytes: 10,
        format: 'svg',
        ...patch,
      });
    await expect(attempt({})).rejects.toBeInstanceOf(ValidationError);
    await expect(attempt({ format: 'png', bytes: 10_000_001 })).rejects.toBeInstanceOf(
      ValidationError,
    );
    await expect(attempt({ kind: 'video', format: 'mp4' })).rejects.toBeInstanceOf(ValidationError);
    expect(await intentStatus()).toBeUndefined();
  });

  it('tidak menandatangani apa pun saat sakelar darurat unggahan dimatikan', async () => {
    const paused = createTestApp(handle, { uploadsEnabled: false });
    await expect(uploadImage(paused)).rejects.toThrow('dinonaktifkan sementara');
    expect(await intentStatus()).toBeUndefined();
  });
});

describe('registrasi', () => {
  it('menyimpan metadata otoritatif dan menghabiskan niat', async () => {
    const media = await uploadImage(app, { width: 1200, height: 800 });
    expect(media).toMatchObject({ width: 1200, height: 800, format: 'png', version: 1 });
    expect(media.blurDataUrl).toMatch(/^data:image\//);
    expect(await intentStatus()).toBe('consumed');
  });

  it('menolak niat milik sesi lain, kedaluwarsa, tertukar, atau dipakai ulang', async () => {
    const file = pngHeader(100, 100);
    const ticket = await ticketFor(app, file);
    await app.storage.acceptUpload({ ...ticket, file });
    const input = { intentId: ticket.intentId, publicId: ticket.publicId, ...description };
    const { media } = app.services;
    await expect(
      media.register({ ...owner, sessionId: 'sesi-lain' }, input),
    ).rejects.toBeInstanceOf(NotFoundError);
    await expect(
      media.register(owner, { ...input, publicId: 'andikadev/local/artikel/lain-abc123' }),
    ).rejects.toBeInstanceOf(NotFoundError);
    app.clock.advance(16 * 60_000);
    await expect(media.register(owner, input)).rejects.toBeInstanceOf(ConflictError);
    app.clock.advance(-16 * 60_000);
    await media.register(owner, input);
    await expect(media.register(owner, input)).rejects.toBeInstanceOf(ConflictError);
  });

  it('menghancurkan aset yang melanggar batas dimensi', async () => {
    const file = pngHeader(7000, 100);
    const ticket = await ticketFor(app, file);
    await app.storage.acceptUpload({ ...ticket, file });
    await expect(
      app.services.media.register(owner, {
        intentId: ticket.intentId,
        publicId: ticket.publicId,
        ...description,
      }),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(await app.storage.getResource(ticket.publicId, 'image')).toBeUndefined();
    expect(await intentStatus()).toBe('failed');
  });

  it('menandai niat yatim ketika basis data gagal, lalu job membersihkannya', async () => {
    const file = pngHeader(100, 100);
    const broken = createTestApp(handle, {
      wrapStorage: (storage) => ({
        ...storage,
        getResource: async (publicId, kind) => {
          const resource = await storage.getResource(publicId, kind);
          return resource && { ...resource, version: 2 ** 53 };
        },
        fetchBlur: () => Promise.resolve('\u0000'),
      }),
    });
    const ticket = await ticketFor(broken, file);
    await broken.storage.acceptUpload({ ...ticket, file });
    await expect(
      broken.services.media.register(owner, {
        intentId: ticket.intentId,
        publicId: ticket.publicId,
        ...description,
      }),
    ).rejects.toThrow();
    expect(await intentStatus()).toBe('orphaned');
    expect(await broken.services.jobs.run('prune-intents')).toMatchObject({
      counts: { intents: 0 },
    });
    broken.clock.advance(DAY + 16 * 60_000);
    expect(await broken.services.jobs.run('prune-intents')).toMatchObject({
      counts: { intents: 1, destroyed: 1, failed: 0 },
    });
    expect(await broken.storage.getResource(ticket.publicId, 'image')).toBeUndefined();
  });
});

describe('pemakaian dan penghapusan', () => {
  async function productWith(mediaId: string | null) {
    return app.services.content.save(owner, {
      entity: 'product',
      id: null,
      version: null,
      input: {
        ...emptyProduct,
        name: 'Templat Uji',
        slug: 'templat-uji',
        body:
          mediaId === null
            ? emptyProduct.body
            : {
                type: 'doc',
                content: [{ type: 'image', attrs: { mediaId, alt: 'Gambar', caption: null } }],
              },
      },
      intent: { kind: 'save' },
    });
  }

  it('menolak menghapus media yang dipakai di teks kaya dan menampilkan pemakainya', async () => {
    const media = await uploadImage(app);
    const product = await productWith(media.id);
    await expect(app.services.media.trash(owner, media.id, 1)).rejects.toBeInstanceOf(
      ConflictError,
    );
    const { usedIn } = await app.services.media.detail(media.id);
    expect(usedIn).toEqual([
      {
        entityType: 'product',
        entityId: product.id,
        field: 'body',
        title: 'Templat Uji',
        trashed: false,
      },
    ]);
    await app.services.content.save(owner, {
      entity: 'product',
      id: product.id,
      version: 1,
      input: { ...emptyProduct, name: 'Templat Uji', slug: 'templat-uji' },
      intent: { kind: 'save' },
    });
    expect((await app.services.media.trash(owner, media.id, 1)).deletedAt).not.toBeNull();
    await expect(productWith(media.id)).rejects.toBeInstanceOf(ValidationError);
  });

  it('memurnikan aset hanya setelah 30 hari dan hanya pada awalan lingkungan aktif', async () => {
    const media = await uploadImage(app);
    const foreign = await uploadImage(app, { name: 'asing.png' });
    await pool.query('update media set public_id = $1 where id = $2', [
      'andikadev/production/umum/asing-abc123',
      foreign.id,
    ]);
    await pool.query('update media set deleted_at = $1', [app.clock.now()]);
    const { jobs } = app.services;
    expect(await jobs.run('purge-media')).toMatchObject({ counts: { deleted: 0 } });
    app.clock.advance(31 * DAY);
    expect(await jobs.run('purge-media')).toMatchObject({
      counts: { deleted: 1, foreign: 1, failed: 0 },
    });
    expect(await app.storage.getResource(media.publicId, 'image')).toBeUndefined();
    const left = await pool.query<{ id: string }>('select id from media');
    expect(left.rows).toEqual([{ id: foreign.id }]);
  });

  it('mencatat kegagalan penyimpanan dan mencoba lagi setelah jeda', async () => {
    let attempts = 0;
    let failing = true;
    const flaky = createTestApp(handle, {
      wrapStorage: (storage): FakeMediaStorage => ({
        ...storage,
        destroy: (publicId, kind) => {
          attempts += 1;
          return failing ? Promise.reject(new Error('gangguan')) : storage.destroy(publicId, kind);
        },
      }),
    });
    const media = await uploadImage(flaky);
    await flaky.services.media.trash(owner, media.id, 1);
    flaky.clock.advance(31 * DAY);
    const { jobs } = flaky.services;
    expect(await jobs.run('purge-media')).toMatchObject({ counts: { failed: 1 } });
    expect(await jobs.run('purge-media')).toMatchObject({ counts: { failed: 0, deleted: 0 } });
    expect(attempts).toBe(1);
    failing = false;
    flaky.clock.advance(3 * 3_600_000);
    expect(await jobs.run('purge-media')).toMatchObject({ counts: { deleted: 1 } });
  });
});

describe('pustaka', () => {
  it('menyaring menurut pemakaian dan teks alternatif', async () => {
    await uploadImage(app, { name: 'beranda.png' });
    await uploadImage(app, { name: 'garis-hias.png', alt: null });
    const query = {
      page: 1,
      pageSize: 20,
      q: '',
      kind: null,
      usage: null,
      missingAlt: false,
      trash: false,
      sort: 'name' as const,
    };
    const { media } = app.services;
    expect((await media.list(query)).items.map((item) => item.displayName)).toEqual([
      'beranda',
      'garis-hias',
    ]);
    expect((await media.list({ ...query, missingAlt: true })).total).toBe(1);
    expect((await media.list({ ...query, usage: 'used' })).total).toBe(0);
    expect((await media.list({ ...query, usage: 'unused' })).total).toBe(2);
    expect((await media.list({ ...query, q: 'halaman contoh' })).total).toBe(1);
  });

  it('melaporkan aset asing dan aset hilang tanpa menghapus apa pun', async () => {
    const missing = await uploadImage(app, { name: 'hilang.png' });
    await app.storage.destroy(missing.publicId, 'image');
    const orphan = await uploadImage(app, { name: 'yatim.png' });
    await pool.query('delete from media where id = $1', [orphan.id]);
    await pool.query('delete from media_upload_intents');
    const { jobs } = app.services;
    expect((await jobs.run('reconcile-media')).status).toBe('succeeded');
    expect(await jobs.mediaHealth()).toMatchObject({
      orphanAssets: [orphan.publicId],
      missingAssets: [missing.publicId],
    });
    expect(await app.storage.getResource(orphan.publicId, 'image')).toBeDefined();
  });

  it('menyimpan hasil meteran selama satu jam', async () => {
    let calls = 0;
    const metered = createTestApp(handle, {
      wrapStorage: (storage) => ({
        ...storage,
        usage: async () => {
          calls += 1;
          return { ...(await storage.usage()), usedPercent: 91 };
        },
      }),
    });
    expect((await metered.services.media.usageMeter()).level).toBe('critical');
    metered.clock.advance(59 * 60_000);
    await metered.services.media.usageMeter();
    expect(calls).toBe(1);
    metered.clock.advance(2 * 60_000);
    await metered.services.media.usageMeter();
    expect(calls).toBe(2);
  });
});
