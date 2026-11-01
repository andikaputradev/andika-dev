import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { themeColors } from '@/config/theme';
import { ThemeColorSync } from './theme-color-sync';

let resolved: string | undefined = 'dark';

vi.mock('next-themes', () => ({ useTheme: () => ({ resolvedTheme: resolved }) }));
vi.mock('next/navigation', () => ({ usePathname: () => '/design' }));

function addMetas(): HTMLMetaElement[] {
  return [
    ['(prefers-color-scheme: light)', '#ffffff'],
    ['(prefers-color-scheme: dark)', '#000000'],
  ].map(([media, content]) => {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.media = media ?? '';
    meta.content = content ?? '';
    document.head.append(meta);
    return meta;
  });
}

describe('ThemeColorSync', () => {
  let metas: HTMLMetaElement[] = [];

  beforeEach(() => {
    metas = addMetas();
    resolved = 'dark';
  });

  afterEach(() => {
    for (const meta of metas) {
      meta.remove();
    }
  });

  it('menyetel semua meta theme-color ke warna tema gelap', () => {
    render(<ThemeColorSync />);
    expect(metas.map((meta) => meta.content)).toEqual([themeColors.dark, themeColors.dark]);
  });

  it('menyetel semua meta theme-color ke warna tema terang', () => {
    resolved = 'light';
    render(<ThemeColorSync />);
    expect(metas.map((meta) => meta.content)).toEqual([themeColors.light, themeColors.light]);
  });

  it('tidak mengubah meta saat tema belum terselesaikan', () => {
    resolved = undefined;
    render(<ThemeColorSync />);
    expect(metas.map((meta) => meta.content)).toEqual(['#ffffff', '#000000']);
  });
});
