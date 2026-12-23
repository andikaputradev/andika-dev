'use server';

import { z } from 'zod';
import { MAX_BULK } from '@/features/content/entities';
import { defineAction } from '@/server/actions/define-action';

const csv = z.object({
  source: z.string().min(1, 'berkas kosong').max(300_000, 'berkas terlalu besar'),
});

export const saveRedirect = defineAction({
  name: 'redirect.save',
  audit: 'mutation',
  input: z.object({
    target: z.object({ id: z.uuid(), version: z.number().int().positive() }).nullable(),
    from: z.string().max(600),
    to: z.string().max(2000),
    code: z.number().int(),
    flatten: z.boolean(),
  }),
  handler: async ({ input, actor, container }) => {
    const { redirects } = container.services;
    const { target, ...values } = input;
    const saved = await (target === null
      ? redirects.create(actor, values)
      : redirects.update(actor, target, values));
    return { id: saved.id, version: saved.version };
  },
});

export const removeRedirects = defineAction({
  name: 'redirect.remove',
  audit: 'mutation',
  rateLimit: [{ limit: 60, windowSeconds: 3600 }],
  input: z.object({ ids: z.array(z.uuid()).min(1).max(MAX_BULK) }),
  handler: async ({ input, actor, container }) => ({
    removed: await container.services.redirects.remove(actor, input.ids),
  }),
});

export const previewRedirectImport = defineAction({
  name: 'redirect.preview_import',
  audit: 'read',
  input: csv,
  handler: ({ input, container }) => container.services.redirects.previewImport(input.source),
});

export const importRedirects = defineAction({
  name: 'redirect.import',
  audit: 'mutation',
  rateLimit: [{ limit: 10, windowSeconds: 3600 }],
  input: csv,
  handler: async ({ input, actor, container }) => ({
    imported: await container.services.redirects.importCsv(actor, input.source),
  }),
});
