import { describe, expect, it } from 'vitest';
import { findEnvInvariantViolations, serverEnvSchema } from './env.schema';

const valid = {
  DATABASE_URL: 'postgresql://app:pw@localhost:5432/db',
  DATABASE_URL_UNPOOLED: 'postgresql://app:pw@localhost:5433/db',
  BETTER_AUTH_SECRET: 'a'.repeat(32),
  BETTER_AUTH_URL: 'http://localhost:3000',
  SITE_URL: 'http://localhost:3000',
};

describe('serverEnvSchema', () => {
  it('menerima konfigurasi valid dan memakai bawaan aman', () => {
    const parsed = serverEnvSchema.parse(valid);
    expect(parsed.SITE_INDEXING).toBe('disabled');
    expect(parsed.SITE_STAGE).toBe('coming-soon');
    expect(parsed.LOG_LEVEL).toBe('info');
  });

  it('menolak rahasia sesi yang pendek', () => {
    const result = serverEnvSchema.safeParse({ ...valid, BETTER_AUTH_SECRET: 'pendek' });
    expect(result.success).toBe(false);
  });

  it('menolak URL basis data non-postgres', () => {
    const result = serverEnvSchema.safeParse({ ...valid, DATABASE_URL: 'mysql://localhost/db' });
    expect(result.success).toBe(false);
  });

  it('menolak variabel wajib yang hilang', () => {
    const rest = Object.fromEntries(Object.entries(valid).filter(([key]) => key !== 'SITE_URL'));
    expect(serverEnvSchema.safeParse(rest).success).toBe(false);
  });
});

describe('findEnvInvariantViolations', () => {
  const base = {
    ...valid,
    SITE_INDEXING: 'disabled' as const,
    SITE_STAGE: 'coming-soon' as const,
    VERCEL_ENV: undefined,
  };

  it('melarang indeks aktif pada preview', () => {
    const violations = findEnvInvariantViolations({
      ...base,
      SITE_INDEXING: 'enabled',
      SITE_STAGE: 'live',
      VERCEL_ENV: 'preview',
    });
    expect(violations).toContain('SITE_INDEXING=enabled hanya boleh pada lingkungan produksi');
  });

  it('mengizinkan indeks aktif pada produksi bertahap live', () => {
    const violations = findEnvInvariantViolations({
      ...base,
      SITE_INDEXING: 'enabled',
      SITE_STAGE: 'live',
      VERCEL_ENV: 'production',
    });
    expect(violations).toHaveLength(0);
  });

  it('mewajibkan tahap live bila indeks aktif', () => {
    const violations = findEnvInvariantViolations({
      ...base,
      SITE_INDEXING: 'enabled',
      VERCEL_ENV: 'production',
    });
    expect(violations).toEqual(['SITE_INDEXING=enabled mensyaratkan SITE_STAGE=live']);
  });

  it('melarang tahap preview pada produksi', () => {
    const violations = findEnvInvariantViolations({
      ...base,
      SITE_STAGE: 'preview',
      VERCEL_ENV: 'production',
    });
    expect(violations).toEqual(['SITE_STAGE=preview tidak boleh dipakai pada lingkungan produksi']);
  });

  it('melarang tahap live di luar produksi tetapi mengizinkannya saat lokal', () => {
    expect(
      findEnvInvariantViolations({ ...base, SITE_STAGE: 'live', VERCEL_ENV: 'preview' }),
    ).toEqual(['SITE_STAGE=live hanya boleh pada lingkungan produksi']);
    expect(findEnvInvariantViolations({ ...base, SITE_STAGE: 'live' })).toEqual([]);
  });

  it('menolak tahap di luar daftar', () => {
    expect(serverEnvSchema.safeParse({ ...valid, SITE_STAGE: 'beta' }).success).toBe(false);
  });

  it('mewajibkan URL pooled dan tanpa pool berbeda pada produksi', () => {
    const violations = findEnvInvariantViolations({
      ...base,
      VERCEL_ENV: 'production',
      DATABASE_URL_UNPOOLED: valid.DATABASE_URL,
    });
    expect(violations).toHaveLength(1);
  });
});
