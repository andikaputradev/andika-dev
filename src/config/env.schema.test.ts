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
  const base = { ...valid, SITE_INDEXING: 'disabled' as const, VERCEL_ENV: undefined };

  it('melarang indeks aktif pada preview', () => {
    const violations = findEnvInvariantViolations({
      ...base,
      SITE_INDEXING: 'enabled',
      VERCEL_ENV: 'preview',
    });
    expect(violations).toHaveLength(1);
  });

  it('mengizinkan indeks aktif pada produksi', () => {
    const violations = findEnvInvariantViolations({
      ...base,
      SITE_INDEXING: 'enabled',
      VERCEL_ENV: 'production',
    });
    expect(violations).toHaveLength(0);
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
