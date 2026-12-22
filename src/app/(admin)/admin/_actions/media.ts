'use server';

import { z } from 'zod';
import { MAX_BULK } from '@/features/content/entities';
import {
  registerMediaSchema,
  updateMediaSchema,
  uploadIntentSchema,
} from '@/features/media/schemas';
import { mediaSorts } from '@/features/media/model';
import { defineAction } from '@/server/actions/define-action';
import { AppError } from '@/server/errors';

const target = z.object({ id: z.uuid(), version: z.number().int().positive() });

export const createUploadIntent = defineAction({
  name: 'media.upload_intent',
  audit: 'mutation',
  rateLimit: [
    { limit: 60, windowSeconds: 3600 },
    { limit: 100, windowSeconds: 86_400 },
  ],
  input: uploadIntentSchema,
  handler: ({ input, actor, container }) =>
    container.services.media.createUploadIntent(actor, input),
});

export const registerMedia = defineAction({
  name: 'media.register',
  audit: 'mutation',
  input: registerMediaSchema,
  handler: ({ input, actor, container }) => container.services.media.register(actor, input),
});

export const updateMediaDetails = defineAction({
  name: 'media.update',
  audit: 'mutation',
  input: updateMediaSchema,
  handler: ({ input, actor, container }) => container.services.media.update(actor, input),
});

export const moveMedia = defineAction({
  name: 'media.move',
  audit: 'mutation',
  rateLimit: [{ limit: 60, windowSeconds: 3600 }],
  input: z.object({
    items: z.array(target).min(1).max(MAX_BULK),
    to: z.enum(['trash', 'active']),
  }),
  handler: async ({ input, actor, container }) => {
    const { media } = container.services;
    const outcome = { done: 0, failed: [] as { id: string; reason: string }[] };
    for (const { id, version } of input.items) {
      try {
        await (input.to === 'trash'
          ? media.trash(actor, id, version)
          : media.restore(actor, id, version));
        outcome.done += 1;
      } catch (error) {
        if (!(error instanceof AppError)) throw error;
        outcome.failed.push({ id, reason: error.publicMessage });
      }
    }
    return outcome;
  },
});

export const mediaDetail = defineAction({
  name: 'media.detail',
  audit: 'read',
  input: z.object({ id: z.uuid() }),
  handler: ({ input, container }) => container.services.media.detail(input.id),
});

export const browseMedia = defineAction({
  name: 'media.browse',
  audit: 'read',
  input: z.object({
    q: z.string().max(100),
    page: z.number().int().positive(),
    kind: z.enum(['image', 'video']),
    sort: z.enum(mediaSorts),
  }),
  handler: ({ input, container }) =>
    container.services.media.list({
      ...input,
      pageSize: 24,
      usage: null,
      missingAlt: false,
      trash: false,
    }),
});
