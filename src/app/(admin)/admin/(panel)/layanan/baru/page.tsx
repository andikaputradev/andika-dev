import type { Metadata } from 'next';
import { loadEditor } from '../../../_ui/editor/load-editor';
import { ServiceEditor } from '../../../_ui/entities/service-editor';

export const metadata: Metadata = { title: 'Tambah Layanan' };

export default async function Page() {
  return <ServiceEditor {...await loadEditor('service', null)} />;
}
