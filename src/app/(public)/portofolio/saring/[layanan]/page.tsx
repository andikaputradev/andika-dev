import type { Metadata } from 'next';
import { portfolioCopy } from '@/content/portfolio';
import { ProjectIndex } from '@/features/projects/components/project-index';
import { projectFilters, projectsFor } from '@/features/projects/domain/filter';
import { getProjects } from '@/features/projects/public';
import { MissingPage } from '@/features/site/components/missing-page';
import { getSiteContext, getSiteSettings } from '@/features/site/public';
import { templateHref } from '@/features/site/whatsapp';
import { buildMetadata, missingPage } from '@/lib/seo/metadata';

type Props = PageProps<'/portofolio/saring/[layanan]'>;

async function findFilter(slug: string) {
  return projectFilters(await getProjects()).find((item) => item.slug === slug) ?? null;
}

export async function generateStaticParams() {
  return projectFilters(await getProjects()).map(({ slug }) => ({ layanan: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const active = await findFilter((await params).layanan);
  if (active === null) return missingPage;
  return buildMetadata(await getSiteContext(), {
    path: '/portofolio',
    title: `${portfolioCopy.title}: ${active.name}`,
    seo: { title: null, description: portfolioCopy.seo.description, noindex: true },
  });
}

export default async function FilteredPortfolioPage({ params }: Props) {
  const { layanan } = await params;
  const [projects, active] = await Promise.all([getProjects(), findFilter(layanan)]);
  if (active === null) return <MissingPage />;
  const [site, settings] = await Promise.all([getSiteContext(), getSiteSettings()]);
  return (
    <ProjectIndex
      site={site}
      projects={projects}
      shown={projectsFor(projects, active.slug)}
      active={active}
      whatsapp={templateHref(settings, 'portofolio')}
    />
  );
}
