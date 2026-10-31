import { z } from 'zod';

export const siteStages = ['coming-soon', 'preview', 'live'] as const;

const postgresUrl = z.string().refine((value) => /^postgres(ql)?:\/\//.test(value), {
  message: 'harus berupa URL postgres:// atau postgresql://',
});

export const serverEnvShape = {
  DATABASE_URL: postgresUrl,
  DATABASE_URL_UNPOOLED: postgresUrl,
  BETTER_AUTH_SECRET: z.string().min(32, 'minimal 32 karakter'),
  BETTER_AUTH_URL: z.url(),
  SITE_URL: z.url(),
  SITE_INDEXING: z.enum(['disabled', 'enabled']).default('disabled'),
  SITE_STAGE: z.enum(siteStages).default('coming-soon'),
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
    'SITE_INDEXING' | 'SITE_STAGE' | 'VERCEL_ENV' | 'DATABASE_URL' | 'DATABASE_URL_UNPOOLED'
  >,
): string[] {
  const violations: string[] = [];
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
