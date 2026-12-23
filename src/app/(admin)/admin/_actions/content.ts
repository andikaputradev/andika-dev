'use server';

import { z } from 'zod';
import { changedFields } from '@/features/content/diff';
import { MAX_BULK } from '@/features/content/entities';
import { CONFIRM_WORD, toRecord } from '@/features/content/record';
import { contentEntities, publicPathFor, staticPublicPaths } from '@/lib/routes';
import { defineAction } from '@/server/actions/define-action';
import { ConflictError } from '@/server/errors';
import { createPreviewToken, PREVIEW_TOKEN_MINUTES } from '@/server/security/preview-token';

const entity = z.enum(contentEntities);
const target = z.object({
  entity,
  id: z.uuid(),
  version: z.number().int().positive(),
});
const publishChange = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('publish') }),
  z.object({ kind: z.literal('schedule'), at: z.date('waktu tidak valid') }),
]);
const change = z.discriminatedUnion('kind', [
  ...publishChange.options,
  z.object({ kind: z.literal('withdraw') }),
  z.object({ kind: z.literal('trash') }),
  z.object({ kind: z.literal('restore') }),
]);

export const saveContent = defineAction({
  name: 'content.save',
  audit: 'mutation',
  input: z.object({
    entity,
    id: z.uuid().nullable(),
    version: z.number().int().positive().nullable(),
    input: z.unknown(),
    intent: z.discriminatedUnion('kind', [
      z.object({ kind: z.literal('save') }),
      ...publishChange.options,
    ]),
    autosave: z.boolean(),
  }),
  handler: async ({ input, actor, container }) => {
    const { content } = container.services;
    const saved = await content.save(actor, input);
    return {
      notices: saved.notices,
      record: toRecord(await content.detail(input.entity, saved.id)),
    };
  },
});

export const transitionContent = defineAction({
  name: 'content.transition',
  audit: 'mutation',
  input: target.extend({ change }),
  handler: async ({ input, actor, container }) => {
    const { content } = container.services;
    const { change: next, ...subject } = input;
    const saved = await content.transition(actor, subject, next);
    return {
      notices: saved.notices,
      record: toRecord(await content.detail(input.entity, input.id)),
    };
  },
});

export const bulkContent = defineAction({
  name: 'content.bulk',
  audit: 'mutation',
  rateLimit: [{ limit: 30, windowSeconds: 3600 }],
  input: z.object({
    entity,
    items: z
      .array(target.omit({ entity: true }))
      .min(1)
      .max(MAX_BULK),
    change: z.object({ kind: z.enum(['publish', 'withdraw', 'trash', 'restore']) }),
  }),
  handler: ({ input, actor, container }) =>
    container.services.content.bulk(actor, input.entity, input.items, input.change),
});

export const purgeContent = defineAction({
  name: 'content.purge',
  audit: 'mutation',
  rateLimit: [{ limit: 60, windowSeconds: 3600 }],
  input: target.extend({ confirm: z.literal(CONFIRM_WORD) }),
  handler: ({ input, actor, container }) => container.services.content.purge(actor, input),
});

export const reorderContent = defineAction({
  name: 'content.reorder',
  audit: 'mutation',
  input: z.object({
    entity,
    items: z
      .array(target.pick({ id: true, version: true }))
      .min(2)
      .max(200),
  }),
  handler: async ({ input, actor, container }) => ({
    moved: await container.services.content.reorder(actor, input.entity, input.items),
  }),
});

export const checkContent = defineAction({
  name: 'content.check',
  audit: 'read',
  input: z.object({ entity, id: z.uuid().nullable(), input: z.unknown() }),
  handler: ({ input, container }) =>
    container.services.content.check(input.entity, input.id, input.input),
});

export const currentContent = defineAction({
  name: 'content.current',
  audit: 'read',
  input: target.omit({ version: true }),
  handler: async ({ input, container }) =>
    toRecord(await container.services.content.detail(input.entity, input.id)),
});

export const compareRevision = defineAction({
  name: 'content.compare_revision',
  audit: 'read',
  input: z.object({ entity, id: z.uuid(), revisionId: z.uuid() }),
  handler: async ({ input, container }) => {
    const { content } = container.services;
    const [revision, current] = await Promise.all([
      content.revision(input.entity, input.id, input.revisionId),
      content.detail(input.entity, input.id),
    ]);
    return {
      version: revision.version,
      changes: changedFields(revision.snapshot, current.input),
    };
  },
});

export const restoreRevision = defineAction({
  name: 'content.restore_revision',
  audit: 'mutation',
  input: target.extend({ revisionId: z.uuid() }),
  handler: async ({ input, actor, container }) => {
    const { content } = container.services;
    const saved = await content.restoreRevision(actor, input);
    return {
      notices: saved.notices,
      record: toRecord(await content.detail(input.entity, input.id)),
    };
  },
});

export const createPreviewLink = defineAction({
  name: 'content.preview_link',
  audit: 'read',
  rateLimit: [{ limit: 60, windowSeconds: 3600 }],
  input: target.omit({ version: true }),
  handler: async ({ input, container }) => {
    const { config, clock, services } = container;
    const meta = await services.content.meta(input.entity, input.id);
    const path = meta.slug === null ? null : publicPathFor(input.entity, meta.slug);
    if (path === null) {
      throw new ConflictError('Konten ini tidak punya halaman publik sendiri.');
    }
    const url = new URL('/api/pratinjau', config.siteUrl);
    url.searchParams.set('token', createPreviewToken(config.previewTokenSecret, path, clock.now()));
    return { url: url.toString(), minutes: PREVIEW_TOKEN_MINUTES };
  },
});

export const searchLinkTargets = defineAction({
  name: 'content.link_targets',
  audit: 'read',
  input: z.object({ q: z.string().max(100) }),
  handler: async ({ input, container }) => {
    const term = input.q.trim().toLowerCase();
    const pages = staticPublicPaths
      .filter((path) => path.includes(term))
      .slice(0, 8)
      .map((path) => ({
        path: path,
        title: path === '/' ? 'Beranda' : path,
        kind: 'Halaman',
      }));
    const found = await container.services.dashboard.linkTargets(input.q);
    return [
      ...found.flatMap((item) => {
        const path = item.slug === null ? null : publicPathFor(item.entity, item.slug);
        return path === null ? [] : [{ path, title: item.title, kind: item.entity }];
      }),
      ...pages,
    ];
  },
});
