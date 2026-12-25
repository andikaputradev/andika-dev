import type { Metadata } from 'next';
import { ArchivePage, archiveMetadata, loadBlog } from '@/features/articles/archive-page';
import { pageNumber } from '@/features/articles/domain/archive-view';
import { getArticles } from '@/features/articles/public';

type Props = PageProps<'/blog/halaman/[nomor]'>;

const load = async ({ params }: Props) => loadBlog(pageNumber((await params).nomor));

export async function generateStaticParams() {
  const { pageCount } = await getArticles(1);
  return Array.from({ length: pageCount - 1 }, (_, index) => ({ nomor: String(index + 2) }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return archiveMetadata(await load(props));
}

export default async function BlogListPage(props: Props) {
  return <ArchivePage view={await load(props)} />;
}
