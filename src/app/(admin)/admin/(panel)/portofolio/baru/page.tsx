import type { Metadata } from 'next';
import { loadEditor } from '../../../_ui/editor/load-editor';
import { ProjectEditor } from '../../../_ui/entities/project-editor';

export const metadata: Metadata = { title: 'Tambah Proyek' };

export default async function Page() {
  return <ProjectEditor {...await loadEditor('project', null)} />;
}
