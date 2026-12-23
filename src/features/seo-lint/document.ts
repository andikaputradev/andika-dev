import type { ContentInputs } from '@/features/content/inputs';
import { ruleFor } from '@/features/content/rules';
import type { ContentEntity } from '@/lib/routes';
import type { LintDocument } from './lint';

export interface ImageFact {
  altText: string | null;
  isDecorative: boolean;
}

export function lintDocumentFor<Entity extends ContentEntity>(
  entity: Entity,
  input: ContentInputs[Entity],
  media: ReadonlyMap<string, ImageFact>,
): LintDocument | null {
  const rule = ruleFor(entity);
  const seo = rule.seo(input);
  if (seo === null) return null;
  const refs = rule.images(input);
  return {
    entity,
    title: rule.title(input),
    slug: rule.slug(input) ?? '',
    seoTitle: seo.seoTitle,
    seoDescription: seo.seoDescription,
    canonicalUrl: seo.canonicalUrl,
    hasOgImage: seo.ogMediaId !== null || refs.some((item) => item.field === 'coverMediaId'),
    excerpt: seo.excerpt,
    images: refs.flatMap(({ field, mediaId }) => {
      const record = media.get(mediaId);
      return record === undefined
        ? []
        : [{ field, alt: record.altText, decorative: record.isDecorative }];
    }),
    body: rule.body(input)?.doc ?? null,
  };
}
