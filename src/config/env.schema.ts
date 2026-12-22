import { z } from 'zod';
import { FAKE_CLOUD_NAME } from '../lib/media/fake-cloud';

export const siteStages = ['coming-soon', 'preview', 'live'] as const;

const postgresUrl = z.string().refine((value) => /^postgres(ql)?:\/\//.test(value), {
  message: 'harus berupa URL postgres:// atau postgresql://',
});

const secret = z
  .string()
  .refine((value) => new TextEncoder().encode(value).length >= 32, 'minimal 32 byte');

const cloudName = z
  .string()
  .regex(/^[a-z0-9][a-z0-9_-]{1,62}$/i, 'hanya huruf, angka, tanda hubung, dan garis bawah');

const flag = z.enum(['true', 'false']);
const isTrue = (value: 'true' | 'false') => value === 'true';

export const publicEnvShape = { NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: cloudName } as const;

export const serverEnvShape = {
  DATABASE_URL: postgresUrl,
  DATABASE_URL_UNPOOLED: postgresUrl,
  BETTER_AUTH_SECRET: z.string().min(32, 'minimal 32 karakter'),
  BETTER_AUTH_URL: z.url(),
  SITE_URL: z.url(),
  SITE_INDEXING: z.enum(['disabled', 'enabled']).default('disabled'),
  SITE_STAGE: z.enum(siteStages).default('coming-soon'),
  CLOUDINARY_CLOUD_NAME: cloudName,
  CLOUDINARY_API_KEY: z.string().regex(/^\d{6,24}$/, 'harus berupa angka'),
  CLOUDINARY_API_SECRET: z.string().min(16, 'minimal 16 karakter'),
  CLOUDINARY_ROOT_FOLDER: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'hanya huruf kecil, angka, dan tanda hubung')
    .default('andikadev'),
  MEDIA_DRIVER: z.enum(['cloudinary', 'fake']).default('cloudinary'),
  MEDIA_VIDEO_ENABLED: flag.default('false').transform(isTrue),
  MEDIA_UPLOADS_ENABLED: flag.default('true').transform(isTrue),
  CRON_SECRET: secret,
  PREVIEW_TOKEN_SECRET: secret,
  SENTRY_DSN: z.url().optional(),
  SENTRY_AUTH_TOKEN: z.string().min(1).optional(),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  VERCEL_ENV: z.enum(['development', 'preview', 'production']).optional(),
  VERCEL_GIT_COMMIT_SHA: z.string().min(1).optional(),
} as const;

export const serverEnvSchema = z.object(serverEnvShape);

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function findEnvInvariantViolations(
  env: Pick<
    ServerEnv,
    | 'SITE_INDEXING'
    | 'SITE_STAGE'
    | 'VERCEL_ENV'
    | 'DATABASE_URL'
    | 'DATABASE_URL_UNPOOLED'
    | 'MEDIA_DRIVER'
    | 'CLOUDINARY_CLOUD_NAME'
    | 'BETTER_AUTH_SECRET'
    | 'CRON_SECRET'
    | 'PREVIEW_TOKEN_SECRET'
  > & { NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?: string | undefined },
): string[] {
  const violations: string[] = [];
  const deployed = env.VERCEL_ENV === 'preview' || env.VERCEL_ENV === 'production';
  if (env.MEDIA_DRIVER === 'fake' && deployed) {
    violations.push('MEDIA_DRIVER=fake dilarang pada preview dan produksi');
  }
  if ((env.MEDIA_DRIVER === 'fake') !== (env.CLOUDINARY_CLOUD_NAME === FAKE_CLOUD_NAME)) {
    violations.push(
      `CLOUDINARY_CLOUD_NAME=${FAKE_CLOUD_NAME} hanya dan selalu dipakai bersama MEDIA_DRIVER=fake`,
    );
  }
  if (env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME !== env.CLOUDINARY_CLOUD_NAME) {
    violations.push('NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME harus sama dengan CLOUDINARY_CLOUD_NAME');
  }
  const secrets = [env.BETTER_AUTH_SECRET, env.CRON_SECRET, env.PREVIEW_TOKEN_SECRET];
  if (new Set(secrets).size !== secrets.length) {
    violations.push(
      'BETTER_AUTH_SECRET, CRON_SECRET, dan PREVIEW_TOKEN_SECRET harus berbeda satu sama lain',
    );
  }
  if (
    env.SITE_INDEXING === 'enabled' &&
    env.VERCEL_ENV !== undefined &&
    env.VERCEL_ENV !== 'production'
  ) {
    violations.push('SITE_INDEXING=enabled hanya boleh pada lingkungan produksi');
  }
  if (env.SITE_INDEXING === 'enabled' && env.SITE_STAGE !== 'live') {
    violations.push('SITE_INDEXING=enabled mensyaratkan SITE_STAGE=live');
  }
  if (env.SITE_STAGE === 'preview' && env.VERCEL_ENV === 'production') {
    violations.push('SITE_STAGE=preview tidak boleh dipakai pada lingkungan produksi');
  }
  if (
    env.SITE_STAGE === 'live' &&
    env.VERCEL_ENV !== undefined &&
    env.VERCEL_ENV !== 'production'
  ) {
    violations.push('SITE_STAGE=live hanya boleh pada lingkungan produksi');
  }
  if (env.DATABASE_URL === env.DATABASE_URL_UNPOOLED && env.VERCEL_ENV === 'production') {
    violations.push(
      'DATABASE_URL dan DATABASE_URL_UNPOOLED harus berbeda pada produksi (pooled berbanding tanpa pool)',
    );
  }
  return violations;
}
