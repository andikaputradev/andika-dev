import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/page-header';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';
import { TermManager } from '../../../_ui/term-manager';

export const metadata: Metadata = { title: 'Kategori artikel' };

export default async function KategoriPage() {
  await requireOwner();
  const terms = await getContainer().services.taxonomy.categories();
  return (
    <>
      <PageHeader
        title="Kategori"
        crumbs={[{ label: 'Artikel', href: '/admin/artikel' }]}
        description="Setiap artikel memiliki satu kategori."
      />
      <TermManager kind="category" terms={terms} />
    </>
  );
}
