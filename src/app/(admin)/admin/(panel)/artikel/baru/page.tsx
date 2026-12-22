import type { Metadata } from 'next';
import { loadEditor } from '../../../_ui/editor/load-editor';
import { ArticleEditor } from '../../../_ui/entities/article-editor';

export const metadata: Metadata = { title: 'Tambah Artikel' };

export default async function Page() {
  return <ArticleEditor {...await loadEditor('article', null)} />;
}
