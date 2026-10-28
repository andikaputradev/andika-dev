import { describe, expect, it } from 'vitest';
import { getPgErrorCode, isUniqueViolation } from './pg-errors';

describe('pg-errors', () => {
  it('membaca kode dari galat langsung maupun dari rantai cause', () => {
    const direct = Object.assign(new Error('x'), { code: '23505' });
    const wrapped = new Error('dibungkus', { cause: direct });
    expect(getPgErrorCode(direct)).toBe('23505');
    expect(getPgErrorCode(wrapped)).toBe('23505');
    expect(isUniqueViolation(wrapped)).toBe(true);
  });

  it('mengabaikan kode yang bukan SQLSTATE dan nilai non-objek', () => {
    expect(getPgErrorCode(Object.assign(new Error('x'), { code: 'ECONNRESET' }))).toBeUndefined();
    expect(getPgErrorCode('teks')).toBeUndefined();
    expect(isUniqueViolation(null)).toBe(false);
  });
});
