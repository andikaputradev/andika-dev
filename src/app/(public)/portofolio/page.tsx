import type { Metadata } from 'next';
import { portfolioCopy } from '@/content/portfolio';
import { ProjectIndex } from '@/features/projects/components/project-index';
import { getProjects } from '@/features/projects/public';
import { MissingPage } from '@/features/site/components/missing-page';
import { getSiteContext, getSiteSettings } from '@/features/site/public';
import { templateHref } from '@/features/site/whatsapp';
import { buildMetadata, missingPage } from '@/lib/seo/metadata';

export async function generateMetadata(): Promise<Metadata> {
  if ((await getProjects()).length === 0) return missingPage;
  return buildMetadata(await getSiteContext(), {
    path: '/portofolio',
    title: portfolioCopy.title,
    seo: { ...portfolioCopy.seo, noindex: false },
  });
}

export default async function PortfolioPage() {
  const projects = await getProjects();
  if (projects.length === 0) return <MissingPage />;
  const [site, settings] = await Promise.all([getSiteContext(), getSiteSettings()]);
  return (
    <ProjectIndex
      site={site}
      projects={projects}
      shown={projects}
      active={null}
      whatsapp={templateHref(settings, 'portofolio')}
    />
  );
}
