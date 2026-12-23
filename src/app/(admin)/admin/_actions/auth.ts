'use server';

import { z } from 'zod';
import { defineAction, defineAuthAction } from '@/server/actions/define-action';

const attempts = [{ limit: 10, windowSeconds: 15 * 60 }] as const;
const secretText = z.string().min(1, 'wajib diisi').max(200);
const totpCode = z
  .string()
  .transform((value) => value.replace(/\s/g, ''))
  .pipe(z.string().regex(/^\d{6}$/, 'kode terdiri dari 6 angka'));
const nothing = z.object({});

export const signIn = defineAuthAction({
  name: 'auth.sign_in',
  access: 'public',
  rateLimit: attempts,
  input: z.object({
    email: z.string().trim().pipe(z.email('email tidak valid')),
    password: secretText,
  }),
  handler: async ({ input, request, container }) => ({
    next: await container.services.auth.signIn(input, request),
  }),
});

export const verifyTotp = defineAuthAction({
  name: 'auth.verify_totp',
  access: 'public',
  rateLimit: attempts,
  input: z.object({ code: totpCode }),
  handler: ({ input, request, container }) =>
    container.services.auth.verifyTotp(input.code, request),
});

export const verifyBackupCode = defineAuthAction({
  name: 'auth.verify_backup_code',
  access: 'public',
  rateLimit: attempts,
  input: z.object({ code: z.string().trim().min(6, 'kode belum lengkap').max(40) }),
  handler: ({ input, request, container }) =>
    container.services.auth.verifyBackupCode(input.code, request),
});

export const startEnrollment = defineAuthAction({
  name: 'auth.start_enrollment',
  access: 'session',
  rateLimit: attempts,
  input: z.object({ password: secretText }),
  handler: ({ input, request, container }) =>
    container.services.auth.startEnrollment(input.password, request),
});

export const confirmEnrollment = defineAuthAction({
  name: 'auth.confirm_enrollment',
  access: 'session',
  rateLimit: attempts,
  input: z.object({ code: totpCode }),
  handler: ({ input, request, container }) =>
    container.services.auth.confirmEnrollment(input.code, request),
});

export const signOut = defineAuthAction({
  name: 'auth.sign_out',
  access: 'session',
  rateLimit: [{ limit: 60, windowSeconds: 15 * 60 }],
  input: nothing,
  handler: ({ request, container }) => container.services.auth.signOut(request),
});

export const regenerateBackupCodes = defineAction({
  name: 'auth.regenerate_backup_codes',
  audit: 'mutation',
  rateLimit: attempts,
  input: z.object({ password: secretText }),
  handler: ({ input, actor, request, container }) =>
    container.services.auth.regenerateBackupCodes(actor, input.password, request),
});

export const changePassword = defineAction({
  name: 'auth.change_password',
  audit: 'mutation',
  rateLimit: attempts,
  input: z
    .object({
      currentPassword: secretText,
      newPassword: z.string().min(14, 'minimal 14 karakter').max(128, 'maksimal 128 karakter'),
      repeatPassword: z.string(),
    })
    .refine((value) => value.newPassword === value.repeatPassword, {
      path: ['repeatPassword'],
      message: 'tidak sama dengan kata sandi baru',
    }),
  handler: ({ input, actor, request, container }) =>
    container.services.auth.changePassword(
      actor,
      { currentPassword: input.currentPassword, newPassword: input.newPassword },
      request,
    ),
});

export const revokeOtherSessions = defineAction({
  name: 'auth.revoke_other_sessions',
  audit: 'mutation',
  input: nothing,
  handler: ({ actor, request, container }) =>
    container.services.auth.revokeOtherSessions(actor, request),
});
