import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const srcRoot = fileURLToPath(new URL('../../', import.meta.url));

const excludedDirectories = ['styles', join('lib', 'design')];
const excludedFiles = [join('config', 'theme.ts')];

const rules = [
  { name: 'warna heksadesimal', pattern: /(?<![\w&#/-])#[0-9a-fA-F]{3,8}(?![\w-])/g },
  { name: 'fungsi warna mentah', pattern: /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color-mix)\(/g },
  {
    name: 'nilai arbitrer dengan satuan',
    pattern: /\[[^\]\s]*\d(?:px|rem|em|vh|vw|vmin|vmax|ch|%)[^\]\s]*\]/g,
  },
];

function sourceFiles(): string[] {
  return readdirSync(srcRoot, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(?:ts|tsx)$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .map((path) => relative(srcRoot, path))
    .filter((path) => !/\.test\.[tj]sx?$/.test(path))
    .filter((path) => !excludedDirectories.some((dir) => path === dir || path.startsWith(dir + sep)))
    .filter((path) => !excludedFiles.includes(path));
}

describe('nilai mentah pada kode aplikasi', () => {
  const files = sourceFiles();

  it('memeriksa berkas sumber yang tidak kosong', () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it.each(rules)('tidak memuat $name di luar lapisan token', ({ pattern }) => {
    const violations = files.flatMap((path) => {
      const content = readFileSync(join(srcRoot, path), 'utf8');
      return [...content.matchAll(pattern)].map((match) => `${path}: ${match[0]}`);
    });
    expect(violations).toEqual([]);
  });
});
