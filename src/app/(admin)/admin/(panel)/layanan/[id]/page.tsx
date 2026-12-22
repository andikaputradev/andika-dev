import type { Metadata } from 'next';
import { loadEditor } from '../../../_ui/editor/load-editor';
import { ServiceEditor } from '../../../_ui/entities/service-editor';

export const metadata: Metadata = { title: 'Sunting Layanan' };

export default async function Page({ params }: PageProps<'/admin/layanan/[id]'>) {
  const { id } = await params;
  return <ServiceEditor key={id} {...await loadEditor('service', id)} />;
}
