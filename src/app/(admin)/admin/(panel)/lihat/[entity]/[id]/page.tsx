import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { entityInfo } from '@/features/content/entities';
import { contentEntities, type ContentEntity } from '@/lib/routes';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';
import { NotFoundError } from '@/server/errors';
import { PreviewFrame } from '../../../../_ui/preview/preview-frame';

export const metadata: Metadata = { title: 'Pratinjau' };

async function loadMeta(entity: ContentEntity, id: string) {
  try {
    return await getContainer().services.content.meta(entity, id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
}

export default async function PreviewFramePage({
  params,
}: PageProps<'/admin/lihat/[entity]/[id]'>) {
  await requireOwner();
  const { entity: entityName, id } = await params;
  const entity = contentEntities.find((name) => name === entityName);
  if (entity === undefined) notFound();
  const meta = await loadMeta(entity, id);
  const info = entityInfo[entity];
  const editPath = `${info.adminPath}/${meta.id}`;
  return (
    <>
      <PageHeader
        title="Pratinjau"
        crumbs={[
          { label: info.plural, href: info.adminPath },
          { label: meta.title, href: editPath },
        ]}
        description="Menampilkan versi yang terakhir disimpan. Tata letak ini memeriksa isi, bukan desain akhir halaman publik."
        actions={
          <Button asChild variant="outline">
            <Link href={editPath as Route}>Kembali menyunting</Link>
          </Button>
        }
      />
      <PreviewFrame entity={entity} id={meta.id} title={meta.title} />
    </>
  );
}
