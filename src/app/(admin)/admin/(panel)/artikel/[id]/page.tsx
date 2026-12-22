import type { Metadata } from 'next';
import { loadEditor } from '../../../_ui/editor/load-editor';
import { ArticleEditor } from '../../../_ui/entities/article-editor';

export const metadata: Metadata = { title: 'Sunting Artikel' };

export default async function Page({ params }: PageProps<'/admin/artikel/[id]'>) {
  const { id } = await params;
  return <ArticleEditor key={id} {...await loadEditor('article', id)} />;
}
