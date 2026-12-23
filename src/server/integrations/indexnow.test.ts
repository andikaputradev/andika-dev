import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createIndexNowNotifier } from './indexnow';

const ENDPOINT = 'https://api.indexnow.org/indexnow';
const server = setupServer();
const notifier = createIndexNowNotifier({
  key: 'kunci-uji-indexnow',
  siteUrl: 'https://andikadev.test',
});
const urls = ['https://andikadev.test/jasa', 'https://andikadev.test/blog/panduan'];

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => {
  server.close();
});

describe('IndexNow', () => {
  it('mengirim host, kunci, lokasi kunci, dan seluruh URL dalam satu POST', async () => {
    const requests: unknown[] = [];
    server.use(
      http.post(ENDPOINT, async ({ request }) => {
        requests.push([request.headers.get('content-type'), await request.json()]);
        return new HttpResponse(null, { status: 200 });
      }),
    );
    expect(await notifier.notify(urls)).toEqual({ ok: true });
    expect(requests).toEqual([
      [
        'application/json; charset=utf-8',
        {
          host: 'andikadev.test',
          key: 'kunci-uji-indexnow',
          keyLocation: 'https://andikadev.test/kunci-uji-indexnow.txt',
          urlList: urls,
        },
      ],
    ]);
  });

  it.each([
    [202, { ok: true }],
    [400, { ok: false, retryable: false, reason: 'indexnow: http-400' }],
    [403, { ok: false, retryable: false, reason: 'indexnow: http-403' }],
    [422, { ok: false, retryable: false, reason: 'indexnow: http-422' }],
    [429, { ok: false, retryable: true, reason: 'indexnow: http-429' }],
    [503, { ok: false, retryable: true, reason: 'indexnow: http-503' }],
  ])('membaca jawaban %i', async (status, expected) => {
    server.use(http.post(ENDPOINT, () => new HttpResponse(null, { status })));
    expect(await notifier.notify(urls)).toEqual(expected);
  });

  it('menandai jaringan putus sebagai dapat dicoba lagi', async () => {
    server.use(http.post(ENDPOINT, () => HttpResponse.error()));
    expect(await notifier.notify(urls)).toEqual({
      ok: false,
      retryable: true,
      reason: 'indexnow: network',
    });
  });
});
