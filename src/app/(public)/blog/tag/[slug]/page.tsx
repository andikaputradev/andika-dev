import type { Metadata } from 'next';
import { ArchivePage, archiveMetadata, loadTerm } from '@/features/articles/archive-page';

type Props = PageProps<'/blog/tag/[slug]'>;

const load = async ({ params }: Props) => loadTerm('tag', (await params).slug, 1);

export function generateStaticParams() {
  return [];
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return archiveMetadata(await load(props));
}

export default async function TagPage(props: Props) {
  return <ArchivePage view={await load(props)} />;
}
