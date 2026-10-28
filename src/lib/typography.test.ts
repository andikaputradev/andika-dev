import { describe, expect, it } from 'vitest';
import { containsForbiddenDash, findForbiddenDashes } from './typography';

const EM = String.fromCharCode(0x2014);
const EN = String.fromCharCode(0x2013);

describe('typography', () => {
  it('menemukan em dash dan en dash beserta posisinya', () => {
    const findings = findForbiddenDashes(`baris satu\nab${EM}cd ${EN}`);
    expect(findings).toEqual([
      { line: 2, column: 3, codePoint: 'U+2014' },
      { line: 2, column: 7, codePoint: 'U+2013' },
    ]);
  });

  it('tidak menandai tanda hubung biasa', () => {
    expect(containsForbiddenDash('a-b - c')).toBe(false);
    expect(containsForbiddenDash(`a${EM}b`)).toBe(true);
  });
});
