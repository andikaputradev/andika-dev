import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { NextRequest, type NextFetchEvent } from 'next/server';
import { describe, expect, it, vi } from 'vitest';
import type { LiveRedirect } from '@/server/redirects/redirect-lookup';
import { config, proxy } from './proxy';

const rules = vi.hoisted(() => new Map<string, LiveRedirect>());

vi.mock('@/server/redirects/live-redirects', () => ({
  findLiveRedirect: (path: string) => Promise.resolve(rules.get(path)),
}));

const event = { waitUntil: () => undefined } as unknown as NextFetchEvent;

const signedIn = { cookie: 'andikadev.session_token=nilai' };
const ask = (path: string, init: { headers?: Record<string, string>; method?: string } = {}) =>
  proxy(new NextRequest(new URL(path, 'https://andikadev.test'), init), event);

describe('proxy admin', () => {
  it('mengalihkan tamu ke masuk dengan alamat tujuan', async () => {
    const response = await ask('/admin/media?q=a');
    expect(response.status).toBe(307);
    const target = new URL(response.headers.get('location') ?? '');
    expect(target.pathname).toBe('/admin/masuk');
    expect(target.searchParams.get('lanjut')).toBe('/admin/media?q=a');
    expect(new URL((await ask('/admin')).headers.get('location') ?? '').search).toBe('');
  });

  it('membiarkan halaman masuk dan permintaan aksi lewat', async () => {
    expect((await ask('/admin/masuk')).status).toBe(200);
    expect((await ask('/admin/media', { method: 'POST' })).status).toBe(200);
  });

  it('memberi nonce yang berbeda pada setiap permintaan', async () => {
    const nonce = async () =>
      /'nonce-([^']+)'/.exec(
        (await ask('/admin', { headers: signedIn })).headers.get('content-security-policy') ?? '',
      )?.[1];
    const first = await nonce();
    expect(first).toBeDefined();
    expect(await nonce()).not.toBe(first);
  });

  it('melarang bingkai kecuali rute pratinjau, dan melarang pengindeksan', async () => {
    const page = (await ask('/admin', { headers: signedIn })).headers;
    const preview = (await ask('/admin/pratinjau/article/1', { headers: signedIn })).headers;
    expect(page.get('x-frame-options')).toBe('DENY');
    expect(page.get('content-security-policy')).toContain("frame-ancestors 'none'");
    expect(preview.get('x-frame-options')).toBe('SAMEORIGIN');
    expect(preview.get('content-security-policy')).toContain("frame-ancestors 'self'");
    expect(page.get('x-robots-tag')).toContain('noindex');
  });
});

const matches = (url: string) =>
  unstable_doesMiddlewareMatch({ config, nextConfig: {}, url: `https://andikadev.test${url}` });

describe('halaman kontak', () => {
  it('memakai CSP bernonce pada halaman dan pengiriman aksinya', async () => {
    for (const method of ['GET', 'POST']) {
      const { headers, status } = await ask('/kontak?layanan=pembuatan-website', { method });
      const csp = headers.get('content-security-policy') ?? '';
      expect(status).toBe(200);
      expect(csp).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
      expect(csp).toContain('frame-src https://challenges.cloudflare.com');
      expect(headers.get('x-frame-options')).toBe('DENY');
      expect(headers.has('x-robots-tag')).toBe(false);
    }
  });

  it('tidak menyentuh halaman terima kasih yang statis', () => {
    expect(matches('/kontak')).toBe(true);
    expect(matches('/kontak/terima-kasih')).toBe(false);
  });
});

describe('huruf besar pada alamat publik', () => {
  it.each(['/Jasa', '/jasa/Pembuatan-Website', '/blog/A/B', '/Admin'])(
    'mengalihkan %s secara permanen ke huruf kecil',
    async (path) => {
      expect(matches(path)).toBe(true);
      const response = await ask(`${path}?utm_source=IG`);
      expect(response.status).toBe(308);
      expect(response.headers.get('location')).toBe(
        `https://andikadev.test${path.toLowerCase()}?utm_source=IG`,
      );
    },
  );

  it.each([
    '/',
    '/jasa',
    '/harga',
    '/faq',
    '/api/test/Berkas',
    '/_next/static/AbC.js',
    '/brand/Icon.png',
    '/robots.txt',
    '/sitemap.xml',
    '/manifest.webmanifest',
    '/blog/rss.xml',
    '/design',
  ])('tidak menyentuh %s', (path) => {
    expect(matches(path)).toBe(false);
  });

  it('membiarkan alamat ganjil lewat tanpa pengalihan', async () => {
    const response = await proxy(
      new NextRequest('https://andikadev.test//Contoh.invalid/a'),
      event,
    );
    expect(response.headers.get('location')).toBeNull();
  });
});

describe('peta redirect', () => {
  it('menjawab dengan kode yang tersimpan dan meneruskan parameter kampanye', async () => {
    rules.set('/layanan', { toPath: '/jasa?dari=lama', statusCode: 301 });
    rules.set('/promo', { toPath: 'https://wa.me/628?text=Halo', statusCode: 302 });
    expect(matches('/layanan')).toBe(true);
    const moved = await ask('/Layanan?utm_source=ig&dari=x');
    expect([moved.status, moved.headers.get('location')]).toEqual([
      301,
      'https://andikadev.test/jasa?dari=lama&utm_source=ig',
    ]);
    expect(moved.headers.get('cache-control')).toBe('public, max-age=3600');
    const promo = await ask('/promo?utm_source=ig');
    expect([promo.status, promo.headers.get('location')]).toEqual([
      302,
      'https://wa.me/628?text=Halo',
    ]);
    expect(promo.headers.get('cache-control')).toBe('no-store');
  });

  it('menjawab 410 dengan halaman penjelasan yang tidak diindeks', async () => {
    rules.set('/lama/keamanan', { toPath: null, statusCode: 410 });
    const response = await ask('/lama/keamanan');
    expect(response.status).toBe(410);
    expect(response.headers.get('content-type')).toBe('text/html; charset=utf-8');
    const html = await response.text();
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(html).toContain('<h1>Halaman ini sudah dihapus</h1>');
  });

  it('mengenali alamat berhuruf nonlatin yang terkodekan', async () => {
    rules.set('/café', { toPath: '/jasa', statusCode: 308 });
    expect((await ask('/caf%C3%A9')).status).toBe(308);
    expect((await ask('/caf%E9')).headers.get('location')).toBeNull();
  });

  it('tidak mengalihkan pengiriman data dan peramban dalam mode draf', async () => {
    rules.set('/lama', { toPath: '/jasa', statusCode: 301 });
    expect((await ask('/lama', { method: 'POST' })).status).toBe(200);
    expect((await ask('/lama', { headers: { cookie: '__prerender_bypass=a' } })).status).toBe(200);
    expect((await ask('/lama')).status).toBe(301);
  });
});
