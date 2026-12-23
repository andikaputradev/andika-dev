import { APIError } from 'better-auth/api';
import type { Actor } from '@/server/actor';
import type { Auth } from '@/server/auth/auth';
import { ConflictError, ForbiddenError, UnauthorizedError, ValidationError } from '@/server/errors';
import type { UnitOfWork } from '@/server/unit-of-work';

export interface OwnerSession {
  userId: string;
  sessionId: string;
  name: string;
  email: string;
  twoFactorEnabled: boolean;
  expiresAt: Date;
}

export interface AuthRequest {
  headers: Headers;
  ipHash: string;
}

export interface Enrollment {
  uri: string;
  secret: string;
  backupCodes: string[];
}

export type SignInNext = 'verify' | 'enroll';

interface AuthServiceDeps {
  auth: Auth;
  uow: UnitOfWork;
}

const credentialCodes = new Set(['INVALID_PASSWORD', 'INVALID_CODE', 'INVALID_BACKUP_CODE']);
const sessionCodes = new Set(['UNAUTHORIZED', 'SESSION_NOT_FRESH', 'INVALID_TWO_FACTOR_COOKIE']);

function rejectCode(error: unknown, field: string, message: string): never {
  if (!(error instanceof APIError)) throw error;
  const code = error.body?.code ?? '';
  if (code === 'ACCOUNT_TEMPORARILY_LOCKED') {
    throw new ConflictError('Terlalu banyak kode salah. Akun dikunci sementara selama 15 menit.', {
      cause: error,
    });
  }
  if (sessionCodes.has(code)) throw new UnauthorizedError({ cause: error });
  if (credentialCodes.has(code)) {
    throw new ValidationError({ [field]: [message] }, { cause: error });
  }
  throw error;
}

export function createAuthService({ auth, uow }: AuthServiceDeps) {
  async function record(actor: Actor, action: string): Promise<void> {
    await uow.mutate(actor, ({ audit }) => {
      audit({ action, entity: 'auth' });
      return Promise.resolve();
    });
  }

  function anonymous(ipHash: string): Actor {
    return { id: 'anonim', sessionId: null, kind: 'system', ipHash };
  }

  async function getSession(headers: Headers): Promise<OwnerSession | undefined> {
    const result = await auth.api.getSession({ headers });
    if (result === null || result.user.role !== 'owner') return undefined;
    return {
      userId: result.user.id,
      sessionId: result.session.id,
      name: result.user.name,
      email: result.user.email,
      twoFactorEnabled: result.user.twoFactorEnabled === true,
      expiresAt: result.session.expiresAt,
    };
  }

  return {
    getSession,

    requireOwner: async (headers: Headers): Promise<OwnerSession> => {
      const session = await getSession(headers);
      if (session === undefined) throw new UnauthorizedError();
      if (!session.twoFactorEnabled) throw new ForbiddenError();
      return session;
    },

    signIn: async (
      input: { email: string; password: string },
      request: AuthRequest,
    ): Promise<SignInNext> => {
      try {
        const result = await auth.api.signInEmail({ body: input, headers: request.headers });
        if ('twoFactorRedirect' in result) {
          return 'verify';
        }
        await record({ ...anonymous(request.ipHash), id: result.user.id }, 'auth.sign_in_password');
        return 'enroll';
      } catch (error) {
        if (error instanceof APIError && error.statusCode < 500) {
          await record(anonymous(request.ipHash), 'auth.sign_in_failed');
          throw new ValidationError(
            { _form: ['Email atau kata sandi tidak cocok.'] },
            { cause: error },
          );
        }
        throw error;
      }
    },

    verifyTotp: async (code: string, request: AuthRequest): Promise<void> => {
      try {
        const result = await auth.api.verifyTOTP({
          body: { code, trustDevice: false },
          headers: request.headers,
        });
        await record({ ...anonymous(request.ipHash), id: result.user.id }, 'auth.sign_in');
      } catch (error) {
        await record(anonymous(request.ipHash), 'auth.totp_failed');
        rejectCode(error, 'code', 'Kode tidak cocok atau sudah kedaluwarsa.');
      }
    },

    verifyBackupCode: async (code: string, request: AuthRequest): Promise<void> => {
      try {
        const result = await auth.api.verifyBackupCode({
          body: { code, trustDevice: false },
          headers: request.headers,
        });
        await record(
          { ...anonymous(request.ipHash), id: result.user.id },
          'auth.sign_in_backup_code',
        );
      } catch (error) {
        await record(anonymous(request.ipHash), 'auth.backup_code_failed');
        rejectCode(error, 'code', 'Kode pemulihan tidak cocok atau sudah dipakai.');
      }
    },

    startEnrollment: async (password: string, request: AuthRequest): Promise<Enrollment> => {
      try {
        const result = await auth.api.enableTwoFactor({
          body: { password, method: 'totp' },
          headers: request.headers,
        });
        if (result.method !== 'totp') throw new ForbiddenError();
        const secret = new URL(result.totpURI).searchParams.get('secret') ?? '';
        return { uri: result.totpURI, secret, backupCodes: result.backupCodes };
      } catch (error) {
        return rejectCode(error, 'password', 'Kata sandi tidak cocok.');
      }
    },

    confirmEnrollment: async (code: string, request: AuthRequest): Promise<void> => {
      try {
        const result = await auth.api.verifyTOTP({
          body: { code, trustDevice: false },
          headers: request.headers,
        });
        await record({ ...anonymous(request.ipHash), id: result.user.id }, 'auth.totp_enabled');
      } catch (error) {
        rejectCode(error, 'code', 'Kode tidak cocok. Periksa jam perangkat lalu coba lagi.');
      }
    },

    regenerateBackupCodes: async (
      actor: Actor,
      password: string,
      request: AuthRequest,
    ): Promise<string[]> => {
      try {
        const result = await auth.api.generateBackupCodes({
          body: { password },
          headers: request.headers,
        });
        await record(actor, 'auth.backup_codes_regenerated');
        return result.backupCodes;
      } catch (error) {
        return rejectCode(error, 'password', 'Kata sandi tidak cocok.');
      }
    },

    changePassword: async (
      actor: Actor,
      input: { currentPassword: string; newPassword: string },
      request: AuthRequest,
    ): Promise<void> => {
      try {
        await auth.api.changePassword({
          body: { ...input, revokeOtherSessions: true },
          headers: request.headers,
        });
        await record(actor, 'auth.password_changed');
      } catch (error) {
        rejectCode(error, 'currentPassword', 'Kata sandi saat ini tidak cocok.');
      }
    },

    revokeOtherSessions: async (actor: Actor, request: AuthRequest): Promise<void> => {
      await auth.api.revokeOtherSessions({ headers: request.headers });
      await record(actor, 'auth.other_sessions_revoked');
    },

    signOut: async (request: AuthRequest): Promise<void> => {
      await auth.api.signOut({ headers: request.headers });
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
