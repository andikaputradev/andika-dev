import type { Metadata } from 'next';
import { loadEditor } from '../../../_pages/load-editor';
import { PageEditor } from '../../../_ui/entities/page-editor';

export const metadata: Metadata = { title: 'Tambah Halaman' };

export default async function Page() {
  return <PageEditor {...await loadEditor('page', null)} />;
}
