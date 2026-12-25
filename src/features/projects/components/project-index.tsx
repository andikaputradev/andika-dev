import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { ClosingBand } from '@/components/site/closing-band';
import { SiteLink } from '@/components/site/site-link';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { portfolioCopy } from '@/content/portfolio';
import type { ProjectDto } from '@/features/content/dto';
import { itemListNode, pageGraph } from '@/lib/seo/json-ld';
import type { SiteContext } from '@/lib/seo/site-context';
import { projectFilters, type ProjectFilter } from '../domain/filter';
import { ProjectCard } from './project-card';

const path = '/portofolio';
const crumbs = [
  { name: 'Beranda', path: '/' },
  { name: 'Portofolio', path },
];

export function ProjectIndex({
  site,
  projects,
  shown,
  active,
  whatsapp,
}: Readonly<{
  site: SiteContext;
  projects: readonly ProjectDto[];
  shown: readonly ProjectDto[];
  active: ProjectFilter | null;
  whatsapp: string;
}>) {
  const filters = projectFilters(projects);
  const options = [{ slug: '', name: 'Semua', href: path }, ...filters];
  return (
    <main id="konten-utama">
      <JsonLd
        graph={pageGraph(site, {
          path,
          type: 'CollectionPage',
          name: portfolioCopy.title,
          description: portfolioCopy.seo.description,
          crumbs,
          nodes: [
            itemListNode(
              site,
              path,
              shown.map((item) => ({ name: item.title, path: item.path })),
            ),
          ],
        })}
      />
      <div className="shell grid gap-10 pt-6 pb-20">
        <div className="grid gap-6">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="type-display title-measure">
            {active === null ? portfolioCopy.title : `${portfolioCopy.title}: ${active.name}`}
          </h1>
          <p className="type-body text-lg">{portfolioCopy.intro}</p>
        </div>
        {filters.length < 2 ? null : (
          <nav aria-label="Saring menurut layanan">
            <ul className="flex flex-wrap gap-x-6">
              {options.map(({ slug, name, href }) => (
                <li key={slug}>
                  <SiteLink
                    href={href}
                    className="nav-link"
                    {...(slug === (active?.slug ?? '') ? { 'aria-current': 'true' as const } : {})}
                  >
                    {name}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <ul className="grid gap-6 md:grid-cols-2">
          {shown.map((project, index) => (
            <ProjectCard key={project.path} project={project} eager={index === 0} />
          ))}
        </ul>
      </div>
      <ClosingBand {...portfolioCopy.closing}>
        <WhatsAppLink href={whatsapp}>Minta contoh serupa lewat WhatsApp</WhatsAppLink>
      </ClosingBand>
    </main>
  );
}
