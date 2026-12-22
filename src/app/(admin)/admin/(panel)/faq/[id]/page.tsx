import type { Metadata } from 'next';
import { loadEditor } from '../../../_ui/editor/load-editor';
import { FaqEditor } from '../../../_ui/entities/faq-editor';

export const metadata: Metadata = { title: 'Sunting FAQ' };

export default async function Page({ params }: PageProps<'/admin/faq/[id]'>) {
  const { id } = await params;
  return <FaqEditor key={id} {...await loadEditor('faq', id)} />;
}
