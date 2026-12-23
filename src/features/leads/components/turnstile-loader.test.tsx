import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { TurnstileApi } from './turnstile-loader';

const api: TurnstileApi = { render: () => 'a', reset: () => undefined, remove: () => undefined };
const scripts = () => [...document.head.querySelectorAll<HTMLScriptElement>('script')];

async function freshLoader() {
  vi.resetModules();
  return (await import('./turnstile-loader')).loadTurnstile;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  delete window.turnstile;
  delete window.turnstileSiap;
  document.head.replaceChildren();
});

describe('loadTurnstile', () => {
  it('menyisipkan satu skrip resmi untuk pemanggilan bersamaan', async () => {
    const load = await freshLoader();
    const both = Promise.all([load(), load()]);
    expect(scripts().map(({ src }) => src)).toEqual([
      'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=turnstileSiap',
    ]);
    window.turnstile = api;
    window.turnstileSiap?.();
    expect(await both).toEqual([api, api]);
    expect(await load()).toBe(api);
  });

  it('membuang skrip yang gagal agar percobaan berikut memuat ulang', async () => {
    const load = await freshLoader();
    const first = load();
    scripts()[0]?.dispatchEvent(new Event('error'));
    await expect(first).rejects.toThrow('Turnstile gagal dimuat');
    expect(scripts()).toEqual([]);

    const second = load();
    vi.advanceTimersByTime(15_000);
    await expect(second).rejects.toThrow('Turnstile gagal dimuat');

    const third = load();
    window.turnstileSiap?.();
    await expect(third).rejects.toThrow('Turnstile gagal dimuat');
  });
});
