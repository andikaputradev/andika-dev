import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { proxy } from './proxy';

const signedIn = { cookie: 'andikadev.session_token=nilai' };
const ask = (path: string, init: { headers?: Record<string, string>; method?: string } = {}) =>
  proxy(new NextRequest(new URL(path, 'https://andikadev.test'), init));

describe('proxy admin', () => {
  it('mengalihkan tamu ke masuk dengan alamat tujuan', () => {
    const response = ask('/admin/media?q=a');
    expect(response.status).toBe(307);
    const target = new URL(response.headers.get('location') ?? '');
    expect(target.pathname).toBe('/admin/masuk');
    expect(target.searchParams.get('lanjut')).toBe('/admin/media?q=a');
    expect(new URL(ask('/admin').headers.get('location') ?? '').search).toBe('');
  });

  it('membiarkan halaman masuk dan permintaan aksi lewat', () => {
    expect(ask('/admin/masuk').status).toBe(200);
    expect(ask('/admin/media', { method: 'POST' }).status).toBe(200);
  });

  it('memberi nonce yang berbeda pada setiap permintaan', () => {
    const nonce = () =>
      /'nonce-([^']+)'/.exec(
        ask('/admin', { headers: signedIn }).headers.get('content-security-policy') ?? '',
      )?.[1];
    const first = nonce();
    expect(first).toBeDefined();
    expect(nonce()).not.toBe(first);
  });

  it('melarang bingkai kecuali rute pratinjau, dan melarang pengindeksan', () => {
    const page = ask('/admin', { headers: signedIn }).headers;
    const preview = ask('/admin/pratinjau/article/1', { headers: signedIn }).headers;
    expect(page.get('x-frame-options')).toBe('DENY');
    expect(page.get('content-security-policy')).toContain("frame-ancestors 'none'");
    expect(preview.get('x-frame-options')).toBe('SAMEORIGIN');
    expect(preview.get('content-security-policy')).toContain("frame-ancestors 'self'");
    expect(page.get('x-robots-tag')).toContain('noindex');
  });
});
