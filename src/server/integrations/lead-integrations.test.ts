import { delay, http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Database } from '@/server/db/database';
import { createLogger } from '@/server/logging/logger';
import { createIntegrations } from './create-integrations';
import { createResendNotifier } from './resend';
import { createTelegramNotifier } from './telegram';
import { createTurnstileVerifier } from './turnstile';

const VERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const EMAILS = 'https://api.resend.com/emails';
const TELEGRAM = 'https://api.telegram.org/bot123:token-uji/sendMessage';

const server = setupServer();
beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});
afterEach(() => {
  server.resetHandlers();
  vi.useRealTimers();
});
afterAll(() => {
  server.close();
});

describe('Turnstile', () => {
  const report = vi.fn();
  const verifier = createTurnstileVerifier('rahasia-turnstile-uji', report);
  const attempt = { token: 'token-uji', idempotencyKey: '7f0f6b0e-0000-4000-8000-000000000001' };
  const replies = (...bodies: (Record<string, unknown> | 'putus')[]) => {
    const requests: unknown[] = [];
    server.use(
      http.post(VERIFY, async ({ request }) => {
        requests.push(await request.json());
        const body = bodies[Math.min(requests.length, bodies.length) - 1];
        return body === 'putus' ? HttpResponse.error() : HttpResponse.json(body);
      }),
    );
    return requests;
  };
  beforeEach(() => {
    report.mockReset();
  });

  it('mengirim rahasia, token, dan kunci idempotensi tanpa alamat IP', async () => {
    const requests = replies({ success: true, 'error-codes': [] });
    expect(await verifier.verify(attempt)).toEqual({ ok: true });
    expect(requests).toEqual([
      {
        secret: 'rahasia-turnstile-uji',
        response: 'token-uji',
        idempotency_key: attempt.idempotencyKey,
      },
    ]);
  });

  it.each([
    [['timeout-or-duplicate'], 'expired'],
    [['invalid-input-response'], 'invalid'],
    [['invalid-input-secret'], 'unavailable'],
  ])('menerjemahkan %j menjadi %s', async (codes, reason) => {
    const requests = replies({ success: false, 'error-codes': codes });
    expect(await verifier.verify(attempt)).toEqual({ ok: false, reason });
    expect(requests).toHaveLength(1);
  });

  it('mengulang sekali dengan kunci yang sama saat penyedia terganggu', async () => {
    const requests = replies('putus', { success: true });
    expect(await verifier.verify(attempt)).toEqual({ ok: true });
    expect(requests).toHaveLength(2);
    expect(requests[0]).toEqual(requests[1]);
    expect(report).toHaveBeenCalledWith(['network']);
  });

  it('menyerah setelah dua percobaan dan menolak token kosong tanpa memanggil penyedia', async () => {
    const requests = replies({ success: false, 'error-codes': ['internal-error'] });
    expect(await verifier.verify(attempt)).toEqual({ ok: false, reason: 'unavailable' });
    expect(requests).toHaveLength(2);
    expect(await verifier.verify({ ...attempt, token: '' })).toEqual({
      ok: false,
      reason: 'invalid',
    });
    expect(await verifier.verify({ ...attempt, token: 'x'.repeat(2049) })).toMatchObject({
      reason: 'invalid',
    });
    expect(requests).toHaveLength(2);
  });

  it('membatasi waktu tunggu', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockImplementation(() => {
      const controller = new AbortController();
      controller.abort(new DOMException('habis', 'TimeoutError'));
      return controller.signal;
    });
    server.use(
      http.post(VERIFY, async () => {
        await delay('infinite');
        return HttpResponse.json({ success: true });
      }),
    );
    expect(await verifier.verify(attempt)).toEqual({ ok: false, reason: 'unavailable' });
    expect(timeout).toHaveBeenCalledWith(4000);
    expect(report).toHaveBeenCalledWith(['timeout']);
    timeout.mockRestore();
  });
});

const notice = {
  deliveryId: 'a3c9b2f0-0000-4000-8000-000000000002',
  leadId: 'b3c9b2f0-0000-4000-8000-000000000003',
  serviceLabel: 'Pembuatan website',
  receivedAt: new Date('2026-12-23T03:00:00Z'),
  adminUrl: 'https://andikadev.test/admin/leads/b3c9b2f0-0000-4000-8000-000000000003',
};

describe('email lewat Resend', () => {
  const notifier = createResendNotifier({
    apiKey: 're_uji_bukan_kunci',
    to: 'pemilik@contoh.test',
    from: 'situs@contoh.test',
  });

  it('mengirim tautan admin dengan kunci idempotensi dan tanpa data pengirim', async () => {
    const seen: { headers: Headers; body: unknown }[] = [];
    server.use(
      http.post(EMAILS, async ({ request }) => {
        seen.push({ headers: request.headers, body: await request.json() });
        return HttpResponse.json({ id: 'surel-1' });
      }),
    );
    expect(await notifier.notify(notice)).toEqual({ ok: true });
    expect(seen[0]?.headers.get('idempotency-key')).toBe(notice.deliveryId);
    expect(seen[0]?.headers.get('authorization')).toBe('Bearer re_uji_bukan_kunci');
    expect(seen[0]?.body).toEqual({
      from: 'situs@contoh.test',
      to: ['pemilik@contoh.test'],
      subject: 'Pesan baru dari formulir kontak: Pembuatan website',
      text: [
        'Ada pesan baru dari formulir kontak.',
        '',
        'Kebutuhan: Pembuatan website',
        'Diterima: 23 Des 2026, 10.00 WIB',
        '',
        `Buka di admin: ${notice.adminUrl}`,
      ].join('\n'),
    });
  });

  it.each([
    [429, { name: 'rate_limit_exceeded' }, true, 'email: 429 rate_limit_exceeded'],
    [500, null, true, 'email: 500'],
    [
      409,
      { name: 'concurrent_idempotent_requests' },
      true,
      'email: 409 concurrent_idempotent_requests',
    ],
    [409, { name: 'invalid_idempotent_request' }, false, 'email: 409 invalid_idempotent_request'],
    [
      403,
      { name: 'validation_error', message: 'domain rahasia' },
      false,
      'email: 403 validation_error',
    ],
    [200, { pesan: 'tanpa id' }, true, 'email: 200'],
  ])('jawaban %i %j: dapat diulang %s', async (status, body, retryable, reason) => {
    server.use(http.post(EMAILS, () => HttpResponse.json(body, { status })));
    expect(await notifier.notify(notice)).toEqual({ ok: false, retryable, reason });
  });

  it('menganggap jaringan putus dapat diulang', async () => {
    server.use(http.post(EMAILS, () => HttpResponse.error()));
    expect(await notifier.notify(notice)).toEqual({
      ok: false,
      retryable: true,
      reason: 'email: network',
    });
  });
});

describe('Telegram', () => {
  const notifier = createTelegramNotifier({ botToken: '123:token-uji', chatId: '-1001' });

  it('mengirim informasi minimal', async () => {
    const bodies: unknown[] = [];
    server.use(
      http.post(TELEGRAM, async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json({ ok: true, result: {} });
      }),
    );
    expect(await notifier.notify(notice)).toEqual({ ok: true });
    expect(bodies).toEqual([
      {
        chat_id: '-1001',
        text: `Pesan baru dari formulir kontak.\nKebutuhan: Pembuatan website\nDiterima: 23 Des 2026, 10.00 WIB\n${notice.adminUrl}`,
        link_preview_options: { is_disabled: true },
      },
    ]);
  });

  it.each([
    [401, false],
    [429, true],
    [502, true],
  ])('jawaban %i tidak membocorkan token pada alasan', async (status, retryable) => {
    server.use(http.post(TELEGRAM, () => HttpResponse.json({ ok: false }, { status })));
    expect(await notifier.notify(notice)).toEqual({
      ok: false,
      retryable,
      reason: `telegram: ${status}`,
    });
  });
});

describe('pemasangan integrasi', () => {
  const logger = createLogger({ level: 'silent' });
  const db = {} as Database;

  it('hanya memasang saluran yang dikonfigurasi', async () => {
    const empty = createIntegrations(
      {
        analyticsMode: 'ga4',
        turnstile: null,
        leadEmail: null,
        leadTelegram: null,
        indexNowKey: null,
        siteUrl: 'https://andikadev.test',
      },
      db,
      logger,
    );
    expect(empty.leadNotifiers).toEqual([]);
    expect(empty.events.active).toBe(false);
    expect(empty.searchNotifier.active).toBe(false);
    expect(await empty.turnstile.verify({ token: 'a', idempotencyKey: 'b' })).toEqual({
      ok: false,
      reason: 'unavailable',
    });
    const full = createIntegrations(
      {
        turnstile: { siteKey: 'situs', secretKey: 'rahasia' },
        leadEmail: { apiKey: 'kunci', to: 'a@contoh.test', from: 'b@contoh.test' },
        leadTelegram: { botToken: '123:token', chatId: '1' },
        analyticsMode: 'first-party',
        indexNowKey: 'kunci-uji-indexnow',
        siteUrl: 'https://andikadev.test',
      },
      db,
      logger,
    );
    expect(full.leadNotifiers.map(({ channel }) => channel)).toEqual(['email', 'telegram']);
    expect(full.events.active).toBe(true);
    expect(full.searchNotifier.active).toBe(true);
    server.use(http.post(VERIFY, () => HttpResponse.error()));
    expect(await full.turnstile.verify({ token: 'a', idempotencyKey: 'b' })).toEqual({
      ok: false,
      reason: 'unavailable',
    });
  });
});
