import { describe, expect, it } from 'vitest';
import { internalRoutePrefixes, isIndexablePath, nonIndexableRoutePrefixes } from './routes';

describe('isIndexablePath', () => {
  it('menolak rute internal beserta subrutenya', () => {
    for (const prefix of internalRoutePrefixes) {
      expect(isIndexablePath(prefix)).toBe(false);
      expect(isIndexablePath(`${prefix}/token`)).toBe(false);
    }
  });

  it('menolak admin dan api', () => {
    expect(isIndexablePath('/admin')).toBe(false);
    expect(isIndexablePath('/api/health')).toBe(false);
  });

  it('menerima halaman publik dan tidak salah menolak awalan serupa', () => {
    expect(isIndexablePath('/')).toBe(true);
    expect(isIndexablePath('/jasa/pembuatan-website')).toBe(true);
    expect(isIndexablePath('/designer')).toBe(true);
    expect(isIndexablePath('/administrasi')).toBe(true);
  });

  it('memuat /design pada daftar awalan yang tidak boleh diindeks', () => {
    expect(nonIndexableRoutePrefixes).toContain('/design');
  });
});
