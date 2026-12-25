import { describe, expect, it } from 'vitest';
import { readBeacon } from './beacon';

function send(body: string, headers: Record<string, string> = {}): Request {
  return new Request('https://andikadev.test/api/events', {
    method: 'POST',
    body,
    headers: { 'sec-fetch-site': 'same-origin', 'user-agent': 'Mozilla/5.0', ...headers },
  });
}

describe('kiriman beacon', () => {
  it('membaca JSON dari halaman sendiri', async () => {
    expect(await readBeacon(send('{"a":1}'))).toEqual({ ok: true, value: { a: 1 } });
  });

  it.each([
    [{ 'sec-fetch-site': 'cross-site' }, 403],
    [{ 'sec-fetch-site': 'same-site' }, 403],
    [{ dnt: '1' }, 204],
    [{ 'sec-gpc': '1' }, 204],
    [{ 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' }, 204],
  ])('menolak %j dengan status %d', async (headers, status) => {
    expect(await readBeacon(send('{}', headers))).toEqual({ ok: false, status });
  });

  it('menolak isi yang terlalu besar atau bukan JSON', async () => {
    expect(await readBeacon(send(`"${'a'.repeat(3000)}"`))).toEqual({ ok: false, status: 413 });
    expect(await readBeacon(send('bukan json'))).toEqual({ ok: false, status: 400 });
  });

  it('membandingkan Origin dengan Host pada peramban tanpa Sec-Fetch-Site', async () => {
    const legacy = (origin: string) => {
      const request = send('{}', { origin, host: 'andikadev.test' });
      request.headers.delete('sec-fetch-site');
      return readBeacon(request);
    };
    expect(await legacy('https://andikadev.test')).toEqual({ ok: true, value: {} });
    expect(await legacy('https://lain.invalid')).toEqual({ ok: false, status: 403 });
    expect(await legacy('null')).toEqual({ ok: false, status: 403 });
  });
});
