import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parseRootDeclarations } from './motion-tokens';

const motionCss = readFileSync(
  fileURLToPath(new URL('../../styles/motion.css', import.meta.url)),
  'utf8',
);

describe('parseRootDeclarations', () => {
  it('membaca deklarasi pada blok :root pertama saja', () => {
    const tokens = parseRootDeclarations(':root { --a: 1ms; --b: calc(var(--a) * 2); } .x { --c: 3; }');
    expect([...tokens.keys()]).toEqual(['--a', '--b']);
    expect(tokens.get('--b')).toBe('calc(var(--a) * 2)');
  });

  it('menolak teks tanpa blok :root', () => {
    expect(() => parseRootDeclarations('.x { --a: 1; }')).toThrow(Error);
  });

  it('membaca token gerak dari motion.css yang nyata', () => {
    const tokens = parseRootDeclarations(motionCss);
    expect(tokens.get('--motion-dur-medium')).toBe('240ms');
    expect(tokens.get('--motion-ease-click')).toBe('cubic-bezier(0.34, 1.56, 0.64, 1)');
  });
});
