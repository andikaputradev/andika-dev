import 'server-only';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { nextCookies } from 'better-auth/next-js';
import { twoFactor } from 'better-auth/plugins';
import { siteConfig } from '@/config/site';
import { SESSION_COOKIE_PREFIX } from '@/lib/security/session-cookie';
import { authSchema } from '@/server/db/auth-schema';
import type { Database } from '@/server/db/database';

export const PASSWORD_MIN = 14;
export const PASSWORD_MAX = 128;
export const SESSION_SECONDS = 12 * 60 * 60;

interface AuthDeps {
  db: Database;
  secret: string;
  baseUrl: string;
}

export function createAuth({ db, secret, baseUrl }: AuthDeps) {
  return betterAuth({
    appName: siteConfig.name,
    baseURL: baseUrl,
    secret,
    telemetry: { enabled: false },
    database: drizzleAdapter(db, { provider: 'pg', schema: authSchema, transaction: true }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: PASSWORD_MIN,
      maxPasswordLength: PASSWORD_MAX,
    },
    session: {
      expiresIn: SESSION_SECONDS,
      disableSessionRefresh: true,
      freshAge: 0,
    },
    rateLimit: { enabled: false },
    user: {
      additionalFields: { role: { type: 'string', input: false, defaultValue: 'owner' } },
      changeEmail: { enabled: false },
      deleteUser: { enabled: false },
    },
    advanced: {
      cookiePrefix: SESSION_COOKIE_PREFIX,
      useSecureCookies: baseUrl.startsWith('https://'),
      defaultCookieAttributes: { httpOnly: true, sameSite: 'lax', path: '/' },
    },
    plugins: [
      twoFactor({
        issuer: siteConfig.name,
        totpOptions: { digits: 6, period: 30 },
        backupCodeOptions: { amount: 10, length: 10, storeBackupCodes: 'encrypted' },
        accountLockout: { enabled: true, maxFailedAttempts: 5, durationSeconds: 900 },
        twoFactorCookieMaxAge: 300,
      }),
      nextCookies(),
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;
