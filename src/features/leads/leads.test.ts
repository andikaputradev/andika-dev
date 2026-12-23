import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { csvCell, csvRow } from './csv';
import { canMoveLead, leadStatuses, leadTransitions, normalizeWhatsApp, replyLink } from './model';

describe('CSV aman formula', () => {
  it.each(['=1+1', '+62812', '-1', '@SUM(A1)', '\t=1', '\r=1'])('menetralkan %j', (value) => {
    expect(csvCell(value)).toBe(`"'${value}"`);
  });

  it('tidak pernah menghasilkan sel yang diawali pemicu formula', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'binary' }), (value) => {
        const cell = csvCell(value);
        expect(cell).not.toMatch(/^"[=+\-@\t\r]/);
        const inner = cell.slice(1, -1).replaceAll('""', '"');
        expect(inner === value || inner === `'${value}`).toBe(true);
      }),
    );
    expect(csvRow(['a', null, 'b"c'])).toBe('"a","","b""c"\r\n');
  });
});

describe('nomor WhatsApp', () => {
  it.each([
    ['0812-3456-7890', '6281234567890'],
    ['+62 812 3456 7890', '6281234567890'],
    ['(0812) 3456.7890', '6281234567890'],
    ['81234567890', '6281234567890'],
  ])('menormalkan %s', (input, expected) => {
    expect(normalizeWhatsApp(input)).toBe(expected);
  });

  it.each(['', '123', '+1 555 0100', '08abc', '62'.repeat(20)])('menolak %j', (input) => {
    expect(normalizeWhatsApp(input)).toBeNull();
    expect(replyLink(input, 'Halo')).toBeNull();
  });

  it('tautan balasan selalu menuju wa.me', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'grapheme' }), (message) => {
        const url = new URL(replyLink('081234567890', message) ?? '');
        expect(url.origin).toBe('https://wa.me');
        expect(url.searchParams.get('text')).toBe(message);
      }),
    );
  });
});

describe('alur status', () => {
  it('mengikuti daftar transisi', () => {
    expect(canMoveLead('new', 'contacted')).toBe(true);
    expect(canMoveLead('new', 'won')).toBe(false);
    for (const status of leadStatuses) {
      expect(leadTransitions[status]).not.toContain(status);
      expect(leadTransitions[status].length).toBeGreaterThan(0);
    }
  });
});
