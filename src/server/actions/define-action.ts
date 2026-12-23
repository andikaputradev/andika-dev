import 'server-only';
import { randomUUID } from 'node:crypto';
import { headers } from 'next/headers';
import { unstable_rethrow } from 'next/navigation';
import type { z } from 'zod';
import type { Actor } from '@/server/actor';
import { getContainer } from '@/server/app-container';
import { clientIp, hashIdentifier } from '@/server/auth/request-context';
import type { Container } from '@/server/container';
import {
  AppError,
  ok,
  toActionResult,
  UnauthorizedError,
  validationErrorFromZod,
  type ActionResult,
} from '@/server/errors';
import type { RateLimitRule } from '@/server/ports/rate-limiter';
import type { AuthRequest, OwnerSession } from '@/server/services/auth-service';
import { withAuditCount } from '@/server/unit-of-work';

interface OwnerContext<Input> {
  input: Input;
  actor: Actor;
  session: OwnerSession;
  request: AuthRequest;
  container: Container;
}

interface ActionConfig<Schema extends z.ZodType, Output> {
  name: string;
  input: Schema;
  audit: 'mutation' | 'read';
  rateLimit?: readonly RateLimitRule[];
  handler: (context: OwnerContext<z.output<Schema>>) => Promise<Output>;
}

export type Action<Input, Output> = (input: Input) => Promise<ActionResult<Output>>;

function parseInput<Schema extends z.ZodType>(schema: Schema, raw: unknown): z.output<Schema> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw validationErrorFromZod(parsed.error);
  }
  return parsed.data;
}

async function authRequest(container: Container): Promise<AuthRequest> {
  const requestHeaders = await headers();
  return {
    headers: requestHeaders,
    ipHash: hashIdentifier(container.config.authSecret, clientIp(requestHeaders)),
  };
}

async function guarded<Output>(
  name: string,
  work: (container: Container) => Promise<Output>,
): Promise<ActionResult<Output>> {
  const container = getContainer();
  try {
    return ok(await work(container));
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof AppError) {
      return toActionResult(error);
    }
    const reference = randomUUID();
    container.logger.error({ err: error, action: name, reference }, 'Aksi gagal');
    return {
      ok: false,
      error: {
        code: 'INTERNAL',
        message: `Server gagal memproses permintaan. Kode rujukan: ${reference}`,
      },
    };
  }
}

export function defineAction<Schema extends z.ZodType, Output>(
  config: ActionConfig<Schema, Output>,
): Action<z.input<Schema>, Output> {
  return async (raw) =>
    guarded(config.name, async (container) => {
      const request = await authRequest(container);
      const session = await container.services.auth.requireOwner(request.headers);
      const actor: Actor = {
        id: session.userId,
        sessionId: session.sessionId,
        kind: 'owner',
        ipHash: request.ipHash,
      };
      if (config.rateLimit !== undefined) {
        await container.rateLimiter.consume(`${config.name}:${actor.id}`, config.rateLimit);
      }
      const input = parseInput(config.input, raw);
      const { result, entries } = await withAuditCount(() =>
        config.handler({ input, actor, session, request, container }),
      );
      if (config.audit === 'mutation' && entries === 0) {
        container.logger.error({ action: config.name }, 'Aksi mutasi selesai tanpa entri audit');
      }
      return result;
    });
}

interface AuthActionConfig<Schema extends z.ZodType, Output> {
  name: string;
  input: Schema;
  access: 'public' | 'session';
  rateLimit: readonly RateLimitRule[];
  handler: (context: {
    input: z.output<Schema>;
    request: AuthRequest;
    container: Container;
  }) => Promise<Output>;
}

export function defineAuthAction<Schema extends z.ZodType, Output>(
  config: AuthActionConfig<Schema, Output>,
): Action<z.input<Schema>, Output> {
  return async (raw) =>
    guarded(config.name, async (container) => {
      const request = await authRequest(container);
      await container.rateLimiter.consume(`${config.name}:${request.ipHash}`, config.rateLimit);
      if (config.access === 'session') {
        const session = await container.services.auth.getSession(request.headers);
        if (session === undefined) {
          throw new UnauthorizedError();
        }
      }
      const input = parseInput(config.input, raw);
      return config.handler({ input, request, container });
    });
}
