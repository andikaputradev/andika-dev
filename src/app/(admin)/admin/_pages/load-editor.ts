import 'server-only';
import { notFound } from 'next/navigation';
import { emptyArticle } from '@/features/articles/schemas';
import type { ContentInputs } from '@/features/content/inputs';
import { toRecord } from '@/features/content/record';
import { mediaRefsOf } from '@/features/content/rules';
import { emptyFaq } from '@/features/faq/schemas';
import { emptyPage } from '@/features/pages/schemas';
import { emptyProduct } from '@/features/products/schemas';
import { emptyProject } from '@/features/projects/schemas';
import { emptyService } from '@/features/services/schemas';
import { emptyTestimonial } from '@/features/testimonials/schemas';
import type { ContentEntity } from '@/lib/routes';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';
import { NotFoundError } from '@/server/errors';
import type { EditorPageProps } from '../_ui/editor/types';

const empties: ContentInputs = {
  service: emptyService,
  product: emptyProduct,
  project: emptyProject,
  article: emptyArticle,
  testimonial: emptyTestimonial,
  faq: emptyFaq,
  page: emptyPage,
};

async function detailOrNotFound<Entity extends ContentEntity>(entity: Entity, id: string) {
  try {
    return await getContainer().services.content.detail(entity, id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
}

export async function loadEditor<Entity extends ContentEntity>(
  entity: Entity,
  id: string | null,
): Promise<EditorPageProps<Entity>> {
  await requireOwner();
  const { config, services } = getContainer();
  const initial = empties[entity];
  const detail = id === null ? null : await detailOrNotFound(entity, id);
  const record = detail === null ? null : toRecord(detail);
  const input = record?.input ?? initial;
  const [issues, options, categories, tags, settings, media] = await Promise.all([
    record?.issues ?? services.content.check(entity, null, initial),
    services.dashboard.editorOptions(entity, id),
    entity === 'article' ? services.taxonomy.categories() : [],
    entity === 'article' ? services.taxonomy.tags() : [],
    services.settings.values(),
    services.media.byIds([...new Set(mediaRefsOf(entity, input).map((ref) => ref.mediaId))]),
  ]);
  return {
    record,
    initial,
    issues,
    media,
    videoEnabled: config.media.videoEnabled,
    presets: settings.whatsapp_templates.items.map(({ key, label }) => ({ key, label })),
    site: {
      origin: new URL(config.siteUrl).origin,
      name: settings.brand.name,
      titleSuffix: settings.seo_defaults.titleSuffix,
      description: settings.seo_defaults.description,
      indexing: config.siteIndexing === 'enabled',
    },
    choices: {
      ...options,
      categories: categories.map(({ id: categoryId, name }) => ({ id: categoryId, title: name })),
      tags: tags.map((tag) => tag.name),
    },
  };
}
