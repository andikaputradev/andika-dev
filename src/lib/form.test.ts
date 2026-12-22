import { describe, expect, it, vi } from 'vitest';
import type { ActionResult } from './action-result';
import { callAction } from './call-action';
import { createFormApi, fieldId } from './form';
import { contentListHref, dateParam, loadContentList, mediaListHref } from './list-params';
import { returnPath } from './return-path';

interface Sample {
  title: string;
  note: string | null;
  price: number | null;
  order: number;
  active: boolean;
  packages: { name: string }[];
}

function setup(errors: Record<string, string[]> = {}) {
  let value: Sample = {
    title: 'Awal',
    note: null,
    price: null,
    order: 1,
    active: false,
    packages: [{ name: 'Satu' }, { name: 'Dua' }],
  };
  const api = () =>
    createFormApi(value, errors, (change) => {
      value = change(value);
    });
  return { api, read: () => value };
}

describe('createFormApi', () => {
  it('mengubah satu isian tanpa menyentuh yang lain', () => {
    const { api, read } = setup();
    api().text('title').onChange('Baru');
    api().optional('note').onChange('Catatan');
    api().amount('price').onChange(1_500_000);
    api().count('order').onChange(null);
    api().toggle('active').onChange(true);
    expect(read()).toMatchObject({
      title: 'Baru',
      note: 'Catatan',
      price: 1_500_000,
      order: 0,
      active: true,
    });
    api().optional('note').onChange('');
    expect(read().note).toBeNull();
  });

  it('memetakan galat dan perubahan ke butir daftar yang tepat', () => {
    const { api, read } = setup({ 'packages.1.name': ['wajib diisi'] });
    const second = api().item('packages', 1).text('name');
    expect(second.name).toBe('packages.1.name');
    expect(second.errors).toEqual(['wajib diisi']);
    expect(api().item('packages', 0).text('name').errors).toBeUndefined();
    second.onChange('Dua baru');
    expect(read().packages).toEqual([{ name: 'Satu' }, { name: 'Dua baru' }]);
    expect(fieldId(second.name)).toBe('isian-packages.1.name');
  });
});

describe('callAction', () => {
  it('meneruskan hasil dan mengubah kegagalan jaringan menjadi pesan', async () => {
    vi.stubGlobal('navigator', { onLine: false });
    const success: ActionResult<number> = { ok: true, data: 1 };
    expect(await callAction(() => Promise.resolve(success))).toBe(success);
    const offline = await callAction(() => Promise.reject(new TypeError('Failed to fetch')));
    expect(offline).toMatchObject({
      error: { message: expect.stringContaining('terputus') as unknown },
    });
    vi.stubGlobal('navigator', { onLine: true });
    const silent = await callAction(() => Promise.reject(new TypeError('Failed to fetch')));
    expect(silent).toMatchObject({
      error: { message: expect.stringContaining('Isian Anda tetap') as unknown },
    });
    vi.unstubAllGlobals();
  });
});

describe('returnPath', () => {
  it.each([
    ['/admin/media?q=a', '/admin/media?q=a'],
    ['/admin', '/admin'],
    ['/admin/masuk/verifikasi', '/admin'],
    ['/administrator', '/admin'],
    ['/blog', '/admin'],
    ['//jahat.test/admin', '/admin'],
    ['https://jahat.test/admin', '/admin'],
    [String.raw`/\jahat.test/admin`, '/admin'],
    ['javascript:alert(1)', '/admin'],
    [undefined, '/admin'],
    [['/admin/media'], '/admin'],
  ])('mengubah %j menjadi %s', (value, expected) => {
    expect(returnPath(value)).toBe(expected);
  });
});

describe('parameter daftar', () => {
  it('memakai bawaan untuk nilai di luar daftar yang diizinkan', () => {
    const params = loadContentList({ urut: 'password', per: '5000', status: 'rahasia', page: 'x' });
    expect(params).toMatchObject({ urut: 'updated', per: 20, status: null, page: 1 });
  });

  it('menulis alamat ringkas tanpa nilai bawaan', () => {
    expect(contentListHref('/admin/artikel', { page: 1, q: 'web' })).toBe('/admin/artikel?q=web');
    expect(mediaListHref('/admin/media', { sampah: true })).toBe('/admin/media?sampah=true');
  });

  it('menolak tanggal yang tidak ada', () => {
    expect(dateParam('2026-12-22')).toBe('2026-12-22');
    expect(dateParam('2026-13-40')).toBeNull();
    expect(dateParam('22/12/2026')).toBeNull();
  });
});
