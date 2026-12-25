import 'server-only';
import { z } from 'zod';
import { formatDateTime } from '@/lib/time';
import type { LeadNotifier } from '@/server/ports/lead-notifier';
import { isTransientStatus, postJson } from './http';

const TIMEOUT_MS = 10_000;

const replySchema = z.object({ ok: z.literal(true) });

export function createTelegramNotifier(options: {
  botToken: string;
  chatId: string;
}): LeadNotifier {
  return {
    channel: 'telegram',
    notify: async ({ serviceLabel, receivedAt, adminUrl }) => {
      const outcome = await postJson({
        url: `https://api.telegram.org/bot${options.botToken}/sendMessage`,
        body: {
          chat_id: options.chatId,
          text: `Pesan baru dari formulir kontak.\nKebutuhan: ${serviceLabel}\nDiterima: ${formatDateTime(receivedAt)}\n${adminUrl}`,
          link_preview_options: { is_disabled: true },
        },
        timeoutMs: TIMEOUT_MS,
      });
      if (!outcome.reached) {
        return { ok: false, retryable: true, reason: `telegram: ${outcome.reason}` };
      }
      if (outcome.status < 300 && replySchema.safeParse(outcome.body).success) return { ok: true };
      return {
        ok: false,
        retryable: outcome.status < 300 || isTransientStatus(outcome.status),
        reason: `telegram: ${outcome.status}`,
      };
    },
  };
}
