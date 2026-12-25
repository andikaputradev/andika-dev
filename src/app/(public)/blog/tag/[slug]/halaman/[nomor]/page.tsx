import type { Metadata } from 'next';
import { ArchivePage, archiveMetadata, loadTerm } from '@/features/articles/archive-page';
import { pageNumber } from '@/features/articles/domain/archive-view';

type Props = PageProps<'/blog/tag/[slug]/halaman/[nomor]'>;

async function load({ params }: Props) {
  const { slug, nomor } = await params;
  return loadTerm('tag', slug, pageNumber(nomor));
}

export function generateStaticParams() {
  return [];
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return archiveMetadata(await load(props));
}

export default async function TagListPage(props: Props) {
  return <ArchivePage view={await load(props)} />;
}
