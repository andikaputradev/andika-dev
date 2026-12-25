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

const integrations = {
  TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
  TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
  RESEND_API_KEY: 're_contoh_uji_bukan_kunci',
  LEAD_NOTIFY_EMAIL_TO: 'pemilik@example.com',
  LEAD_NOTIFY_EMAIL_FROM: 'situs@example.com',
  TELEGRAM_BOT_TOKEN: `123456:${'t'.repeat(35)}`,
  TELEGRAM_CHAT_ID: '-1001234567890',
  INDEXNOW_KEY: 'rahasia-indexnow-uji-0001',
  IP_HASH_SECRET: 'i'.repeat(32),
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

  it.each(['CRON_SECRET', 'PREVIEW_TOKEN_SECRET', 'IP_HASH_SECRET'])(
    'menolak %s di bawah 32 byte',
    (key) => {
      expect(serverEnvSchema.safeParse({ ...valid, [key]: 'x'.repeat(31) }).success).toBe(false);
    },
  );

  it('menjadikan integrasi Fase 4 opsional dengan analitik pihak pertama sebagai bawaan', () => {
    const parsed = serverEnvSchema.parse(valid);
    expect(parsed.ANALYTICS_MODE).toBe('first-party');
    expect(parsed.TURNSTILE_SECRET_KEY).toBeUndefined();
    expect(serverEnvSchema.safeParse({ ...valid, ...integrations }).success).toBe(true);
  });

  it.each([
    ['INDEXNOW_KEY', 'pendek'],
    ['INDEXNOW_KEY', 'x'.repeat(129)],
    ['INDEXNOW_KEY', 'kunci/dengan/garis-miring'],
    ['LEAD_NOTIFY_EMAIL_TO', 'bukan-email'],
    ['TELEGRAM_BOT_TOKEN', 'bukan-token'],
    ['TELEGRAM_CHAT_ID', 'nama percakapan'],
    ['GA4_MEASUREMENT_ID', 'UA-123'],
    ['ANALYTICS_MODE', 'plausible'],
  ])('menolak %s bernilai %s', (key, value) => {
    expect(serverEnvSchema.safeParse({ ...valid, [key]: value }).success).toBe(false);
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
    ANALYTICS_MODE: 'first-party' as const,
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
      ...integrations,
      SITE_INDEXING: 'enabled',
      SITE_STAGE: 'live',
      VERCEL_ENV: 'production',
    });
    expect(violations).toHaveLength(0);
  });

  it('menahan peluncuran bila formulir kontak belum dapat menerima leads dengan aman', () => {
    const violations = findEnvInvariantViolations({
      ...base,
      SITE_STAGE: 'live',
      VERCEL_ENV: 'production',
    });
    expect(violations).toEqual([
      'SITE_STAGE=live di produksi memerlukan TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY, RESEND_API_KEY, LEAD_NOTIFY_EMAIL_TO, LEAD_NOTIFY_EMAIL_FROM, IP_HASH_SECRET',
    ]);
  });

  it.each([
    ['TURNSTILE_SITE_KEY', 'TURNSTILE_SITE_KEY dan TURNSTILE_SECRET_KEY harus diisi bersama'],
    [
      'RESEND_API_KEY',
      'RESEND_API_KEY, LEAD_NOTIFY_EMAIL_TO, dan LEAD_NOTIFY_EMAIL_FROM harus diisi bersama',
    ],
    ['TELEGRAM_CHAT_ID', 'TELEGRAM_BOT_TOKEN dan TELEGRAM_CHAT_ID harus diisi bersama'],
  ] as const)('menolak %s yang diisi sendirian', (key, message) => {
    expect(findEnvInvariantViolations({ ...base, [key]: integrations[key] })).toEqual([message]);
  });

  it('mengikat pengukuran GA4 dengan modenya', () => {
    const message = 'GA4_MEASUREMENT_ID diisi hanya dan selalu bersama ANALYTICS_MODE=ga4';
    expect(findEnvInvariantViolations({ ...base, ANALYTICS_MODE: 'ga4' })).toEqual([message]);
    expect(findEnvInvariantViolations({ ...base, GA4_MEASUREMENT_ID: 'G-ABC12345' })).toEqual([
      message,
    ]);
    expect(
      findEnvInvariantViolations({
        ...base,
        ANALYTICS_MODE: 'ga4',
        GA4_MEASUREMENT_ID: 'G-ABC12345',
      }),
    ).toEqual([]);
  });

  it('menolak rahasia hash IP yang sama dengan rahasia lain', () => {
    expect(findEnvInvariantViolations({ ...base, IP_HASH_SECRET: base.CRON_SECRET })).toHaveLength(
      1,
    );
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
