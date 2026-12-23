import type { z } from 'zod';
import type { ActionError, ActionResult, ErrorCode } from '@/lib/action-result';

export type { ActionResult, ErrorCode } from '@/lib/action-result';

interface CauseOptions {
  cause?: unknown;
}

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly publicMessage: string;

  constructor(code: ErrorCode, status: number, publicMessage: string, options?: CauseOptions) {
    super(publicMessage, options);
    this.name = new.target.name;
    this.code = code;
    this.status = status;
    this.publicMessage = publicMessage;
  }
}

export class ValidationError extends AppError {
  readonly fieldErrors: Record<string, string[]>;

  constructor(fieldErrors: Record<string, string[]>, options?: CauseOptions) {
    super(
      'VALIDATION',
      422,
      'Data yang dikirim belum valid. Periksa isian yang ditandai.',
      options,
    );
    this.fieldErrors = fieldErrors;
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, options?: CauseOptions) {
    super('NOT_FOUND', 404, `${resource} tidak ditemukan.`, options);
  }
}

export class ConflictError extends AppError {
  constructor(message: string, options?: CauseOptions) {
    super('CONFLICT', 409, message, options);
  }
}

export class UnauthorizedError extends AppError {
  constructor(options?: CauseOptions) {
    super('UNAUTHORIZED', 401, 'Sesi tidak valid. Masuk kembali untuk melanjutkan.', options);
  }
}

export class ForbiddenError extends AppError {
  constructor(options?: CauseOptions) {
    super('FORBIDDEN', 403, 'Akun ini tidak memiliki izin untuk tindakan tersebut.', options);
  }
}

export class RateLimitedError extends AppError {
  readonly retryAfterSeconds: number;

  constructor(retryAfterSeconds: number, options?: CauseOptions) {
    super('RATE_LIMITED', 429, 'Terlalu banyak permintaan. Coba lagi beberapa saat lagi.', options);
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

function toActionError(error: AppError): ActionError {
  const base: ActionError = { code: error.code, message: error.publicMessage };
  return error instanceof ValidationError ? { ...base, fieldErrors: error.fieldErrors } : base;
}

export function toActionResult(error: unknown): ActionResult<never> {
  if (!(error instanceof AppError)) {
    throw error;
  }
  return { ok: false, error: toActionError(error) };
}

export function toHttpResponse(error: unknown): Response {
  if (!(error instanceof AppError)) {
    throw error;
  }
  const headers = new Headers({ 'Cache-Control': 'no-store' });
  if (error instanceof RateLimitedError) {
    headers.set('Retry-After', String(error.retryAfterSeconds));
  }
  return Response.json({ error: toActionError(error) }, { status: error.status, headers });
}

export function validationErrorFromZod(error: z.ZodError): ValidationError {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length === 0 ? '_form' : issue.path.map(String).join('.');
    (fieldErrors[key] ??= []).push(issue.message);
  }
  return new ValidationError(fieldErrors, { cause: error });
}
