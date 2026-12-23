import { generate } from 'otplib';
import type { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAuth, type Auth } from '../../src/server/auth/auth';
import type { DatabaseHandle } from '../../src/server/db/database';
import {
  ConflictError,
  ForbiddenError,
  UnauthorizedError,
  ValidationError,
} from '../../src/server/errors';
import { createAuthService, type AuthService } from '../../src/server/services/auth-service';
import { createOwnerAccountService } from '../../src/server/services/owner-account';
import { createUnitOfWork } from '../../src/server/unit-of-work';
import { owner, testConfig } from './app';
import { migratedDatabase } from './helpers';

const jar = vi.hoisted(() => new Map<string, string>());

vi.mock('next/headers.js', () => ({
  cookies: () =>
    Promise.resolve({
      set: (name: string, value: string, options?: { maxAge?: number }) => {
        if (value === '' || options?.maxAge === 0) jar.delete(name);
        else jar.set(name, value);
      },
    }),
  headers: () => Promise.resolve(new Headers()),
}));

let handle: DatabaseHandle;
let pool: Pool;
let auth: Auth;
let service: AuthService;
let accounts: ReturnType<typeof createOwnerAccountService>;

const email = 'pemilik@contoh.test';
const password = 'sandi uji yang cukup panjang';

function request() {
  const cookie = [...jar].map(([name, value]) => `${name}=${encodeURIComponent(value)}`).join('; ');
  return { headers: new Headers({ cookie }), ipHash: 'ip-uji' };
}

beforeAll(async () => {
  handle = await migratedDatabase();
  pool = handle.pool;
});

afterAll(async () => {
  await handle.close();
});

beforeEach(async () => {
  jar.clear();
  await pool.query('truncate table users, verifications cascade');
  auth = createAuth({
    db: handle.db,
    secret: testConfig.authSecret,
    baseUrl: testConfig.authBaseUrl,
  });
  const uow = createUnitOfWork(handle.db, { invalidate: () => undefined });
  service = createAuthService({ auth, uow });
  accounts = createOwnerAccountService({ auth, uow });
});

async function enroll(): Promise<{ secret: string; backupCodes: string[] }> {
  await accounts.create({ name: 'Pemilik Uji', email, password });
  expect(await service.signIn({ email, password }, request())).toBe('enroll');
  const enrollment = await service.startEnrollment(password, request());
  await service.confirmEnrollment(await generate({ secret: enrollment.secret }), request());
  return enrollment;
}

describe('akun pemilik', () => {
  it('menutup pendaftaran mandiri', async () => {
    await expect(
      auth.api.signUpEmail({ body: { name: 'Penyusup', email: 'x@contoh.test', password } }),
    ).rejects.toThrow();
    expect((await pool.query('select 1 from users')).rowCount).toBe(0);
  });

  it('menolak akun kedua dan kata sandi pendek', async () => {
    await expect(
      accounts.create({ name: 'Pemilik', email, password: 'pendek' }),
    ).rejects.toBeInstanceOf(ValidationError);
    await accounts.create({ name: 'Pemilik', email, password });
    await expect(
      accounts.create({ name: 'Kedua', email: 'lain@contoh.test', password }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it('mereset kata sandi, TOTP, dan sesi', async () => {
    await enroll();
    await accounts.reset({ email, password: 'kata sandi pengganti 2026' });
    await expect(service.requireOwner(request().headers)).rejects.toBeInstanceOf(UnauthorizedError);
    jar.clear();
    expect(await service.signIn({ email, password: 'kata sandi pengganti 2026' }, request())).toBe(
      'enroll',
    );
  });
});

describe('masuk dua langkah', () => {
  it('menahan akses admin sampai TOTP aktif', async () => {
    await accounts.create({ name: 'Pemilik Uji', email, password });
    await expect(service.requireOwner(request().headers)).rejects.toBeInstanceOf(UnauthorizedError);
    await service.signIn({ email, password }, request());
    await expect(service.requireOwner(request().headers)).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('memverifikasi TOTP dan mencatat audit tanpa email', async () => {
    const { secret, backupCodes } = await enroll();
    expect(backupCodes).toHaveLength(10);
    expect(await service.requireOwner(request().headers)).toMatchObject({ twoFactorEnabled: true });
    await service.signOut(request());
    jar.clear();
    expect(await service.signIn({ email, password }, request())).toBe('verify');
    await expect(service.requireOwner(request().headers)).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(service.verifyTotp('000000', request())).rejects.toBeInstanceOf(ValidationError);
    await service.verifyTotp(await generate({ secret }), request());
    expect(await service.requireOwner(request().headers)).toMatchObject({ email });
    const audit = await pool.query<{ dump: string }>(
      "select string_agg(audit_logs::text, ' ') as dump from audit_logs where entity = 'auth'",
    );
    expect(audit.rows[0]?.dump).toContain('auth.totp_failed');
    expect(audit.rows[0]?.dump).not.toContain(email);
  });

  it('memakai kode pemulihan hanya sekali', async () => {
    const { backupCodes } = await enroll();
    const code = backupCodes[0] ?? '';
    const signIn = async () => {
      jar.clear();
      await service.signIn({ email, password }, request());
    };
    await signIn();
    await service.verifyBackupCode(code, request());
    await signIn();
    await expect(service.verifyBackupCode(code, request())).rejects.toBeInstanceOf(ValidationError);
  });

  it('mengunci akun setelah lima kode salah', async () => {
    const { secret } = await enroll();
    jar.clear();
    await service.signIn({ email, password }, request());
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await service.verifyTotp('000000', request()).catch(() => undefined);
    }
    jar.clear();
    await service.signIn({ email, password }, request());
    await expect(service.verifyTotp(await generate({ secret }), request())).rejects.toBeInstanceOf(
      ConflictError,
    );
  });

  it('memberi pesan yang sama untuk email dan kata sandi salah', async () => {
    await accounts.create({ name: 'Pemilik Uji', email, password });
    const errorOf = (input: { email: string; password: string }) =>
      service.signIn(input, request()).then(
        () => undefined,
        (error: unknown) => (error instanceof ValidationError ? error.fieldErrors : error),
      );
    const wrongEmail = await errorOf({ email: 'lain@contoh.test', password });
    expect(wrongEmail).toEqual(await errorOf({ email, password: 'sandi yang keliru sekali' }));
    expect(wrongEmail).toEqual({ _form: ['Email atau kata sandi tidak cocok.'] });
  });
});

describe('pengelolaan sesi', () => {
  it('membedakan sesi berakhir dari kata sandi salah', async () => {
    await enroll();
    await expect(service.startEnrollment('sandi yang keliru', request())).rejects.toBeInstanceOf(
      ValidationError,
    );
    jar.clear();
    await expect(service.startEnrollment(password, request())).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
    await expect(service.verifyTotp('123456', request())).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('mengganti kata sandi dan mencabut sesi lain', async () => {
    await enroll();
    await expect(
      service.changePassword(
        owner,
        { currentPassword: 'keliru', newPassword: 'kata sandi baru 2026' },
        request(),
      ),
    ).rejects.toBeInstanceOf(ValidationError);
    await service.changePassword(
      owner,
      { currentPassword: password, newPassword: 'kata sandi baru 2026' },
      request(),
    );
    const sessions = await pool.query('select 1 from sessions');
    expect(sessions.rowCount).toBe(1);
  });

  it('mengakhiri sesi setelah dua belas jam', async () => {
    await enroll();
    await pool.query("update sessions set expires_at = now() - interval '1 second'");
    await expect(service.requireOwner(request().headers)).rejects.toBeInstanceOf(UnauthorizedError);
  });
});
