import type { Metadata } from 'next';
import { ArchivePage, archiveMetadata, loadBlog } from '@/features/articles/archive-page';

export async function generateMetadata(): Promise<Metadata> {
  return archiveMetadata(await loadBlog(1));
}

export default async function BlogPage() {
  return <ArchivePage view={await loadBlog(1)} />;
}
