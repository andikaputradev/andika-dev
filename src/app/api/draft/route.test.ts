import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const session = vi.hoisted(() => ({ readDraftToken: vi.fn(), openDraftSession: vi.fn() }));

vi.mock('@/config/env', () => ({ env: { SITE_URL: 'https://andikadev.com' } }));
vi.mock('@/server/draft/draft-session', () => session);

const open = (token: string) =>
  GET(
    new NextRequest(`https://andikadev.com/api/draft?token=${token}&tujuan=https://lain.invalid`),
  );

describe('/api/draft', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('membuka sesi dan mengalihkan hanya ke jalur di dalam token', async () => {
    const expiresAt = new Date('2026-12-23T00:15:00Z');
    session.readDraftToken.mockReturnValue({ ok: true, path: '/blog/panduan', expiresAt });
    const response = await open('sah');
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('https://andikadev.com/blog/panduan');
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(session.openDraftSession).toHaveBeenCalledWith('sah', expiresAt);
  });

  it.each([
    ['invalid', 401, 'tidak sah'],
    ['expired', 410, 'kedaluwarsa'],
  ])('menolak token %s tanpa membuka sesi', async (reason, status, text) => {
    session.readDraftToken.mockReturnValue({ ok: false, reason });
    const response = await open('x');
    expect(response.status).toBe(status);
    expect(await response.text()).toContain(text);
    expect(response.headers.get('x-robots-tag')).toContain('noindex');
    expect(session.openDraftSession).not.toHaveBeenCalled();
  });
});
