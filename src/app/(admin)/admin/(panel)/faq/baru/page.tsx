import type { Metadata } from 'next';
import { loadEditor } from '../../../_pages/load-editor';
import { FaqEditor } from '../../../_ui/entities/faq-editor';

export const metadata: Metadata = { title: 'Tambah FAQ' };

export default async function Page() {
  return <FaqEditor {...await loadEditor('faq', null)} />;
}
