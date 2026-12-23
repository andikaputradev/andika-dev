import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/page-header';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';
import { TermManager } from '../../../_ui/term-manager';

export const metadata: Metadata = { title: 'Tag artikel' };

export default async function TagPage() {
  await requireOwner();
  const terms = await getContainer().services.taxonomy.tags();
  return (
    <>
      <PageHeader
        title="Tag"
        crumbs={[{ label: 'Artikel', href: '/admin/artikel' }]}
        description="Tag juga dibuat otomatis saat diketik di formulir artikel."
      />
      <TermManager kind="tag" terms={terms} />
    </>
  );
}
