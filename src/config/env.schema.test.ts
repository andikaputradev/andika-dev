import { describe, expect, it } from 'vitest';
import { FAKE_CLOUD_NAME } from '../lib/media/fake-cloud';
import { findEnvInvariantViolations, serverEnvSchema } from './env.schema';

const valid = {
  DATABASE_URL: 'postgresql://app:pw@localhost:5432/db',
  DATABASE_URL_UNPOOLED: 'postgresql://app:pw@localhost:5433/db',
  BETTER_AUTH_SECRET: 'a'.repeat(32),
  BETTER_AUTH_URL: 'http://localhost:3000',
  SITE_URL: 'http://localhost:3000',
  CLOUDINARY_CLOUD_NAME: 'akun-uji',
  CLOUDINARY_API_KEY: '123456789012345',
  CLOUDINARY_API_SECRET: 's'.repeat(24),
  CRON_SECRET: 'c'.repeat(32),
  PREVIEW_TOKEN_SECRET: 'p'.repeat(32),
};

describe('serverEnvSchema', () => {
  it('menerima konfigurasi valid dan memakai bawaan aman', () => {
    const parsed = serverEnvSchema.parse(valid);
    expect(parsed.SITE_INDEXING).toBe('disabled');
    expect(parsed.SITE_STAGE).toBe('coming-soon');
    expect(parsed.LOG_LEVEL).toBe('info');
    expect(parsed.MEDIA_DRIVER).toBe('cloudinary');
    expect(parsed.MEDIA_VIDEO_ENABLED).toBe(false);
    expect(parsed.CLOUDINARY_ROOT_FOLDER).toBe('andikadev');
  });

  it('menolak rahasia sesi yang pendek', () => {
    const result = serverEnvSchema.safeParse({ ...valid, BETTER_AUTH_SECRET: 'pendek' });
    expect(result.success).toBe(false);
  });

  it('menolak URL basis data non-postgres', () => {
    const result = serverEnvSchema.safeParse({ ...valid, DATABASE_URL: 'mysql://localhost/db' });
    expect(result.success).toBe(false);
  });

  it.each(Object.keys(valid))('menolak bila %s hilang', (missing) => {
    const rest = Object.fromEntries(Object.entries(valid).filter(([key]) => key !== missing));
    expect(serverEnvSchema.safeParse(rest).success).toBe(false);
  });

  it.each(['CRON_SECRET', 'PREVIEW_TOKEN_SECRET'])('menolak %s di bawah 32 byte', (key) => {
    expect(serverEnvSchema.safeParse({ ...valid, [key]: 'x'.repeat(31) }).success).toBe(false);
  });
});

describe('findEnvInvariantViolations', () => {
  const base = {
    ...valid,
    SITE_INDEXING: 'disabled' as const,
    SITE_STAGE: 'coming-soon' as const,
    VERCEL_ENV: undefined,
    MEDIA_DRIVER: 'cloudinary' as const,
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: valid.CLOUDINARY_CLOUD_NAME,
  };

  const fake = {
    ...base,
    MEDIA_DRIVER: 'fake' as const,
    CLOUDINARY_CLOUD_NAME: FAKE_CLOUD_NAME,
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: FAKE_CLOUD_NAME,
  };

  it('mengizinkan penyimpanan palsu hanya di luar deployment', () => {
    expect(findEnvInvariantViolations(fake)).toEqual([]);
    for (const VERCEL_ENV of ['preview', 'production'] as const) {
      expect(findEnvInvariantViolations({ ...fake, VERCEL_ENV })).toContain(
        'MEDIA_DRIVER=fake dilarang pada preview dan produksi',
      );
    }
  });

  it('mengikat nama cloud palsu dengan penyimpanan palsu', () => {
    expect(findEnvInvariantViolations({ ...fake, MEDIA_DRIVER: 'cloudinary' })).toHaveLength(1);
    expect(
      findEnvInvariantViolations({ ...base, MEDIA_DRIVER: 'fake' }).some((item) =>
        item.includes(FAKE_CLOUD_NAME),
      ),
    ).toBe(true);
  });

  it('menolak nama cloud publik yang berbeda dari nama cloud server', () => {
    expect(
      findEnvInvariantViolations({ ...base, NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: 'akun-lain' }),
    ).toEqual(['NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME harus sama dengan CLOUDINARY_CLOUD_NAME']);
  });

  it('menolak rahasia yang dipakai ulang', () => {
    expect(
      findEnvInvariantViolations({ ...base, CRON_SECRET: base.PREVIEW_TOKEN_SECRET }),
    ).toHaveLength(1);
  });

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
