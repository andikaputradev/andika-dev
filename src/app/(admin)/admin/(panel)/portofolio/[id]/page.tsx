import type { Metadata } from 'next';
import { loadEditor } from '../../../_ui/editor/load-editor';
import { ProjectEditor } from '../../../_ui/entities/project-editor';

export const metadata: Metadata = { title: 'Sunting Proyek' };

export default async function Page({ params }: PageProps<'/admin/portofolio/[id]'>) {
  const { id } = await params;
  return <ProjectEditor key={id} {...await loadEditor('project', id)} />;
}
