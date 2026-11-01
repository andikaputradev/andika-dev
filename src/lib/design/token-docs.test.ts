import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { renderTokenDocs } from './token-docs';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const css = readFileSync(`${root}src/styles/tokens.css`, 'utf8');
const committed = readFileSync(`${root}docs/design/01-token.md`, 'utf8');

describe('docs/design/01-token.md', () => {
  it('sama persis dengan hasil pembangkitan dari tokens.css', () => {
    const date = /^- Tanggal: (\d{4}-\d{2}-\d{2})$/m.exec(committed)?.[1];
    expect(date).toBeDefined();
    expect(committed).toBe(renderTokenDocs(css, date ?? ''));
  });

  it('memuat seluruh pasangan kontras dengan hasil lulus', () => {
    expect(committed).not.toContain('GAGAL');
    expect(committed).toContain('`ink` pada `page`');
  });
});
