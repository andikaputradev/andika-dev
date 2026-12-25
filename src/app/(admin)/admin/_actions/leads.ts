'use server';

import { z } from 'zod';
import { CONFIRM_WORD } from '@/features/content/record';
import { leadExportSchema, leadNoteSchema, leadStatusSchema } from '@/features/leads/schemas';
import { defineAction } from '@/server/actions/define-action';

export const moveLeadStatus = defineAction({
  name: 'lead.move',
  audit: 'mutation',
  input: leadStatusSchema,
  handler: ({ input, actor, container }) => container.services.leads.move(actor, input),
});

export const addLeadNote = defineAction({
  name: 'lead.note',
  audit: 'mutation',
  input: leadNoteSchema,
  handler: ({ input, actor, container }) =>
    container.services.leads.addNote(actor, input.id, input.note),
});

export const removeLead = defineAction({
  name: 'lead.remove',
  audit: 'mutation',
  rateLimit: [{ limit: 60, windowSeconds: 3600 }],
  input: z.object({ id: z.uuid(), confirm: z.literal(CONFIRM_WORD) }),
  handler: ({ input, actor, container }) => container.services.leads.remove(actor, input.id),
});

export const retryLeadNotifications = defineAction({
  name: 'lead.notify_retry',
  audit: 'mutation',
  rateLimit: [{ limit: 12, windowSeconds: 3600 }],
  input: z.object({}),
  handler: async ({ actor, container }) => {
    const requeued = await container.services.leadOutbox.retryFailed(actor);
    return { requeued, ...(await container.services.leadOutbox.deliverDue()) };
  },
});

export const prepareLeadExport = defineAction({
  name: 'lead.export',
  audit: 'mutation',
  rateLimit: [{ limit: 10, windowSeconds: 3600 }],
  input: leadExportSchema,
  handler: ({ input, actor, container }) => container.services.leads.prepareExport(actor, input),
});
