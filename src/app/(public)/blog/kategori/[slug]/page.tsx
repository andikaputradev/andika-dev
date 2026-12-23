import type { Metadata } from 'next';
import { ArchivePage, archiveMetadata, loadTerm } from '@/features/articles/archive-page';
import { getCategories } from '@/features/articles/public';

type Props = PageProps<'/blog/kategori/[slug]'>;

const load = async ({ params }: Props) => loadTerm('category', (await params).slug, 1);

export async function generateStaticParams() {
  return (await getCategories()).map(({ path }) => ({ slug: path.split('/').at(-1) ?? '' }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return archiveMetadata(await load(props));
}

export default async function CategoryPage(props: Props) {
  return <ArchivePage view={await load(props)} />;
}
