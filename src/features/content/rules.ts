import { articleGate } from '@/features/articles/schemas';
import type { ContentInputs } from '@/features/content/inputs';
import type { PublishIssue } from '@/features/content/issues';
import { deriveContent } from '@/features/content/rich-text/derive';
import type { RichTextDoc } from '@/features/content/rich-text/types';
import type { SeoValues } from '@/features/content/seo-input';
import { faqGate } from '@/features/faq/schemas';
import { pageGate } from '@/features/pages/schemas';
import { productGate } from '@/features/products/schemas';
import { projectGate } from '@/features/projects/schemas';
import { serviceGate, type PackageInput, type ServiceInput } from '@/features/services/schemas';
import { quoteEditProblems, testimonialGate } from '@/features/testimonials/schemas';
import type { ContentEntity } from '@/lib/routes';

export interface MediaRef {
  field: string;
  mediaId: string;
}

export interface EntityRule<Input> {
  title: (input: Input) => string;
  slug: (input: Input) => string | null;
  gate: (input: Input) => PublishIssue[];
  body: (input: Input) => { field: string; doc: RichTextDoc } | null;
  withBody: (input: Input, doc: RichTextDoc) => Input;
  images: (input: Input) => MediaRef[];
  seo: (input: Input) => (SeoValues & { excerpt: string | null }) | null;
  auditExtra?: (before: Input, after: Input) => Record<string, unknown>;
  editProblems?: (before: Input, after: Input) => Record<string, string[]>;
}

function ref(field: string, mediaId: string | null): MediaRef[] {
  return mediaId === null ? [] : [{ field, mediaId }];
}

const priceFields = ['priceMinIdr', 'priceMaxIdr', 'priceUnit', 'priceOnRequest'] as const;

export function packagePriceChanges(
  before: readonly PackageInput[],
  after: readonly PackageInput[],
): { package: string; changes: Record<string, { from: unknown; to: unknown }> }[] {
  const previous = new Map(before.map((item) => [item.id ?? item.slug, item]));
  return after.flatMap((item) => {
    const old = previous.get(item.id ?? item.slug);
    if (old === undefined) return [];
    const changes = Object.fromEntries(
      priceFields
        .filter((field) => old[field] !== item[field])
        .map((field) => [field, { from: old[field], to: item[field] }]),
    );
    return Object.keys(changes).length > 0 ? [{ package: item.slug, changes }] : [];
  });
}

function packageSetChanges(before: ServiceInput, after: ServiceInput): Record<string, unknown> {
  const oldSlugs = new Set(before.packages.map((item) => item.slug));
  const newSlugs = new Set(after.packages.map((item) => item.slug));
  const prices = packagePriceChanges(before.packages, after.packages);
  const added = [...newSlugs].filter((slug) => !oldSlugs.has(slug));
  const removed = [...oldSlugs].filter((slug) => !newSlugs.has(slug));
  return {
    ...(prices.length > 0 ? { packagePrices: prices } : {}),
    ...(added.length > 0 ? { packagesAdded: added } : {}),
    ...(removed.length > 0 ? { packagesRemoved: removed } : {}),
  };
}

const entityRules: {
  [Entity in keyof ContentInputs]: EntityRule<ContentInputs[Entity]>;
} = {
  service: {
    title: (input) => input.name,
    slug: (input) => input.slug,
    gate: serviceGate,
    body: (input) => ({ field: 'body', doc: input.body }),
    withBody: (input, body) => ({ ...input, body }),
    images: (input) => ref('ogMediaId', input.ogMediaId),
    seo: (input) => ({ ...input, excerpt: null }),
    auditExtra: packageSetChanges,
  },
  product: {
    title: (input) => input.name,
    slug: (input) => input.slug,
    gate: productGate,
    body: (input) => ({ field: 'body', doc: input.body }),
    withBody: (input, body) => ({ ...input, body }),
    images: (input) => ref('ogMediaId', input.ogMediaId),
    seo: (input) => ({ ...input, excerpt: null }),
  },
  project: {
    title: (input) => input.title,
    slug: (input) => input.slug,
    gate: projectGate,
    body: () => null,
    withBody: (input) => input,
    images: (input) => [
      ...ref('coverMediaId', input.coverMediaId),
      ...ref('ogMediaId', input.ogMediaId),
      ...input.gallery.map((mediaId) => ({ field: 'gallery', mediaId })),
    ],
    seo: (input) => ({ ...input, excerpt: null }),
  },
  article: {
    title: (input) => input.title,
    slug: (input) => input.slug,
    gate: articleGate,
    body: (input) => ({ field: 'body', doc: input.body }),
    withBody: (input, body) => ({ ...input, body }),
    images: (input) => [
      ...ref('coverMediaId', input.coverMediaId),
      ...ref('ogMediaId', input.ogMediaId),
    ],
    seo: (input) => input,
  },
  testimonial: {
    title: (input) => input.authorName,
    slug: () => null,
    gate: testimonialGate,
    body: () => null,
    withBody: (input) => input,
    images: (input) => ref('evidenceMediaId', input.evidenceMediaId),
    seo: () => null,
    editProblems: quoteEditProblems,
  },
  faq: {
    title: (input) => input.question,
    slug: (input) => input.slug,
    gate: faqGate,
    body: (input) => ({ field: 'answer', doc: input.answer }),
    withBody: (input, answer) => ({ ...input, answer }),
    images: () => [],
    seo: () => null,
  },
  page: {
    title: (input) => input.title,
    slug: (input) => input.slug,
    gate: pageGate,
    body: (input) => ({ field: 'body', doc: input.body }),
    withBody: (input, body) => ({ ...input, body }),
    images: (input) => ref('ogMediaId', input.ogMediaId),
    seo: (input) => ({ ...input, excerpt: null }),
  },
};

export function ruleFor<Entity extends ContentEntity>(
  entity: Entity,
): EntityRule<ContentInputs[Entity]> {
  return entityRules[entity];
}

export function mediaRefsOf<Entity extends ContentEntity>(
  entity: Entity,
  input: ContentInputs[Entity],
): MediaRef[] {
  const rule = ruleFor(entity);
  const body = rule.body(input);
  const inline =
    body === null
      ? []
      : deriveContent(body.doc).mediaIds.map((mediaId) => ({ mediaId, field: body.field }));
  return [...rule.images(input), ...inline];
}
