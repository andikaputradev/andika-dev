'use server';

import { z } from 'zod';
import { categoryInputSchema, tagInputSchema } from '@/features/articles/schemas';
import { defineAction } from '@/server/actions/define-action';

const target = z.object({ id: z.uuid(), version: z.number().int().positive() });

export const saveCategory = defineAction({
  name: 'taxonomy.save_category',
  audit: 'mutation',
  input: z.object({ target: target.nullable(), input: categoryInputSchema }),
  handler: ({ input, actor, container }) =>
    container.services.taxonomy.saveCategory(actor, input.target, input.input),
});

export const saveTag = defineAction({
  name: 'taxonomy.save_tag',
  audit: 'mutation',
  input: z.object({ target: target.nullable(), input: tagInputSchema }),
  handler: ({ input, actor, container }) =>
    container.services.taxonomy.saveTag(actor, input.target, input.input.name),
});

export const removeTerm = defineAction({
  name: 'taxonomy.remove',
  audit: 'mutation',
  input: z.object({ kind: z.enum(['category', 'tag']), target }),
  handler: ({ input, actor, container }) =>
    container.services.taxonomy.remove(actor, input.kind, input.target),
});
