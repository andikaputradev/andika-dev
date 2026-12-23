import { readFileSync } from 'node:fs';
import { globSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { auditActionLabel, auditEntityLabel, auditFieldLabel, readAuditMetadata } from './labels';

const recorded = new Set(
  globSync('src/server/**/*.ts').flatMap((path) =>
    [
      ...readFileSync(path, 'utf8').matchAll(/(?:action:|record\([^)]*?)\s*'([a-z]+\.[a-z_]+)'/g),
    ].map((match) => match[1] ?? ''),
  ),
);

describe('label audit', () => {
  it('menyediakan label Indonesia untuk setiap tindakan yang dicatat server', () => {
    expect(recorded.size).toBeGreaterThan(20);
    expect([...recorded].filter((action) => auditActionLabel(action) === action)).toEqual([]);
  });

  it('memakai nama asli bila label belum ada', () => {
    expect(auditActionLabel('baru.sekali')).toBe('baru.sekali');
    expect(auditEntityLabel('article')).toBe('Artikel');
    expect(auditFieldLabel('rows')).toBe('Jumlah baris');
  });

  it('memisahkan perubahan, isian yang diredaksi, dan fakta', () => {
    expect(
      readAuditMetadata({
        diff: { title: { from: 'a', to: 'b' }, evidenceNote: 'diredaksi' },
        statusCode: 301,
        slug: { from: 'lama', to: 'baru' },
      }),
    ).toEqual({
      changes: [
        { field: 'title', from: 'a', to: 'b', redacted: false },
        { field: 'evidenceNote', from: null, to: null, redacted: true },
        { field: 'slug', from: 'lama', to: 'baru', redacted: false },
      ],
      facts: [{ name: 'statusCode', value: 301 }],
    });
    expect(readAuditMetadata(null)).toEqual({ changes: [], facts: [] });
  });
});
