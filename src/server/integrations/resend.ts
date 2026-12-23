import 'server-only';
import { z } from 'zod';
import { formatDateTime } from '@/lib/time';
import type { LeadNotifier } from '@/server/ports/lead-notifier';
import { isTransientStatus, postJson } from './http';

const EMAIL_URL = 'https://api.resend.com/emails';
const TIMEOUT_MS = 10_000;

const errorSchema = z.object({ name: z.string().regex(/^[a-z_]{1,60}$/) });
const acceptedSchema = z.object({ id: z.string().min(1) });

export function createResendNotifier(options: {
  apiKey: string;
  to: string;
  from: string;
}): LeadNotifier {
  return {
    channel: 'email',
    notify: async ({ deliveryId, serviceLabel, receivedAt, adminUrl }) => {
      const outcome = await postJson({
        url: EMAIL_URL,
        headers: {
          Authorization: `Bearer ${options.apiKey}`,
          'Idempotency-Key': deliveryId,
          'User-Agent': 'andikadev-web',
        },
        body: {
          from: options.from,
          to: [options.to],
          subject: `Pesan baru dari formulir kontak: ${serviceLabel}`,
          text: [
            'Ada pesan baru dari formulir kontak.',
            '',
            `Kebutuhan: ${serviceLabel}`,
            `Diterima: ${formatDateTime(receivedAt)}`,
            '',
            `Buka di admin: ${adminUrl}`,
          ].join('\n'),
        },
        timeoutMs: TIMEOUT_MS,
      });
      if (!outcome.reached)
        return { ok: false, retryable: true, reason: `email: ${outcome.reason}` };
      if (outcome.status < 300 && acceptedSchema.safeParse(outcome.body).success) {
        return { ok: true };
      }
      const name = errorSchema.safeParse(outcome.body).data?.name;
      return {
        ok: false,
        retryable:
          outcome.status < 300 ||
          isTransientStatus(outcome.status) ||
          name === 'concurrent_idempotent_requests',
        reason: `email: ${outcome.status}${name === undefined ? '' : ` ${name}`}`,
      };
    },
  };
}
