import type { Metadata } from 'next';
import { loadEditor } from '../../../_pages/load-editor';
import { PageEditor } from '../../../_ui/entities/page-editor';

export const metadata: Metadata = { title: 'Sunting Halaman' };

export default async function Page({ params }: PageProps<'/admin/halaman/[id]'>) {
  const { id } = await params;
  return <PageEditor key={id} {...await loadEditor('page', id)} />;
}
