import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { imageRenderer } from '@/features/content/render/rich-text-image';
import { mediaRefsOf } from '@/features/content/rules';
import { replyLink } from '@/features/leads/model';
import { contentEntities } from '@/lib/routes';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';
import { NotFoundError } from '@/server/errors';
import {
  PreviewContent,
  type PreviewContext,
  type PreviewItem,
} from '../../../../_ui/preview/preview-content';
import { PreviewSurface } from '../../../../_ui/preview/preview-surface';

export const metadata: Metadata = { title: 'Pratinjau' };

async function loadPreview(
  entityName: string,
  id: string,
): Promise<{ item: PreviewItem; context: PreviewContext }> {
  const entity = contentEntities.find((name) => name === entityName);
  if (entity === undefined) notFound();
  const { content, media, settings } = getContainer().services;
  try {
    const { input } = await content.detail(entity, id);
    const refs = mediaRefsOf(entity, input);
    const [assets, { contact, whatsapp_templates: templates }] = await Promise.all([
      media.byIds([...new Set(refs.map((ref) => ref.mediaId))]),
      settings.values(),
    ]);
    const library = new Map(assets.map((asset) => [asset.id, asset]));
    return {
      item: { entity, input } as PreviewItem,
      context: {
        media: library,
        image: imageRenderer(library),
        whatsappHref: (preset) => {
          const template = templates.items.find((item) => item.key === preset);
          return template === undefined ? null : replyLink(contact.whatsapp, template.message);
        },
      },
    };
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
}

export default async function PreviewPage({
  params,
  searchParams,
}: PageProps<'/admin/pratinjau/[entity]/[id]'>) {
  await requireOwner();
  const { entity, id } = await params;
  const { tema } = await searchParams;
  const { item, context } = await loadPreview(entity, id);
  return (
    <div
      data-theme={tema === 'gelap' ? 'dark' : 'light'}
      className="min-h-dvh bg-page font-sans text-ink"
    >
      <PreviewSurface>
        <main id="konten-utama" className="mx-auto grid max-w-3xl gap-6 px-4 py-8">
          <PreviewContent item={item} context={context} />
        </main>
      </PreviewSurface>
    </div>
  );
}
