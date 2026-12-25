import type { Metadata } from 'next';
import { CloudinaryImage } from '@/components/media/cloudinary-image';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { ClosingBand } from '@/components/site/closing-band';
import { SiteLink } from '@/components/site/site-link';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { portfolioCopy } from '@/content/portfolio';
import { CaseSection } from '@/features/projects/components/case-section';
import { getProject, getProjects } from '@/features/projects/public';
import { MissingPage } from '@/features/site/components/missing-page';
import { getSiteContext, getSiteSettings, isDraftView } from '@/features/site/public';
import { whatsappHref } from '@/features/site/whatsapp';
import { pageGraph, projectNodes } from '@/lib/seo/json-ld';
import { absoluteUrl, buildMetadata, missingPage } from '@/lib/seo/metadata';
import { PROJECT_COVER_SHAPE } from '@/features/projects/model';

type Props = PageProps<'/portofolio/[slug]'>;

export async function generateStaticParams() {
  return (await getProjects()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject((await params).slug);
  if (project === null) return missingPage;
  const [site, draft] = await Promise.all([getSiteContext(), isDraftView(project.path)]);
  return buildMetadata(site, {
    path: project.path,
    title: project.title,
    seo: { ...project.seo, description: project.seo.description ?? project.summary },
    draft,
  });
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (project === null) return <MissingPage />;
  const [settings, site, projects] = await Promise.all([
    getSiteSettings(),
    getSiteContext(),
    getProjects(),
  ]);
  const others = projects.filter((item) => item.path !== project.path).slice(0, 3);
  const crumbs = [
    { name: 'Beranda', path: '/' },
    { name: 'Portofolio', path: '/portofolio' },
    { name: project.title, path: project.path },
  ];
  const facts = [
    ['Klien', project.clientLabel],
    ['Jenis pekerjaan', project.categoryLabel],
    ['Teknologi', project.techStack.join(', ')],
  ].filter(([, detail]) => detail !== '');
  const links = [
    ['Buka hasilnya', project.liveUrl],
    ['Lihat catatan proyek', project.sourceUrl],
  ].filter((link): link is [string, string] => link[1] !== null);
  return (
    <main id="konten-utama">
      <JsonLd
        graph={pageGraph(site, {
          path: project.path,
          name: project.title,
          description: project.seo.description ?? project.summary,
          publishedAt: project.publishedAt,
          updatedAt: project.updatedAt,
          crumbs,
          nodes: projectNodes(site, project),
          about: `${absoluteUrl(site.origin, project.path)}#karya`,
        })}
      />
      <article className="shell grid gap-12 pt-6 pb-20">
        <div className="grid gap-8">
          <Breadcrumbs crumbs={crumbs} />
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            <header className="grid content-start gap-5 lg:col-span-7">
              <h1 className="type-display">{project.title}</h1>
              <p className="type-body text-lg">{project.summary}</p>
            </header>
            <div className="cut-plate outlined cut-lg grid content-start gap-4 p-6 md:p-8 lg:col-span-5">
              <dl className="grid gap-4">
                {facts.map(([term, detail]) => (
                  <div key={term} className="grid gap-1 border-b border-line-soft pb-3">
                    <dt className="text-ink-muted">{term}</dt>
                    <dd className="font-bold">{detail}</dd>
                  </div>
                ))}
              </dl>
              {links.map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center text-link underline"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>
        {project.cover === null ? null : (
          <CloudinaryImage
            asset={project.cover}
            shape={PROJECT_COVER_SHAPE}
            sizes="(min-width: 75rem) 75rem, 100vw"
            className="h-auto w-full border-2 border-line"
            eager
          />
        )}
        <CaseSection title="Masalah" text={project.problem} />
        <CaseSection title="Solusi" text={project.solution} />
        {project.results.length === 0 ? null : (
          <section className="grid gap-6">
            <h2 className="type-h2">Hasil</h2>
            <dl className="grid gap-x-10 md:grid-cols-2">
              {project.results.map((result) => (
                <div
                  key={result.label}
                  className="grid content-start gap-1 border-t-2 border-line py-5"
                >
                  <dt className="font-bold">{result.label}</dt>
                  <dd className="type-h2">{result.value}</dd>
                  {result.sourceNote === '' ? null : (
                    <dd className="text-sm text-ink-muted">Sumber: {result.sourceNote}</dd>
                  )}
                </div>
              ))}
            </dl>
          </section>
        )}
        {project.gallery.length === 0 ? null : (
          <section className="grid gap-6">
            <h2 className="type-h2">Tampilan</h2>
            <ul className="grid items-start gap-6 md:grid-cols-2">
              {project.gallery.map((asset) => (
                <li key={asset.publicId} className="border-2 border-line bg-surface p-3">
                  <CloudinaryImage
                    asset={asset}
                    sizes="(min-width: 75rem) 36rem, (min-width: 48rem) 50vw, 100vw"
                    className="h-auto w-full"
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
        {project.service === null ? null : (
          <p className="type-body border-t-2 border-line pt-5">
            Isi paket dan kisaran harganya ada di halaman{' '}
            <SiteLink href={project.service.path} className="text-link underline">
              {project.service.name}
            </SiteLink>
            .
          </p>
        )}
        {others.length === 0 ? null : (
          <section className="grid gap-3">
            <h2 className="type-h3">Contoh lain</h2>
            <ul>
              {others.map(({ title, path }) => (
                <li key={path}>
                  <SiteLink
                    href={path}
                    className="inline-flex min-h-11 items-center text-link underline"
                  >
                    {title}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
      <ClosingBand {...portfolioCopy.closing}>
        <WhatsAppLink
          href={whatsappHref(
            settings,
            `Halo ${settings.brand.name}, saya ingin yang serupa dengan contoh "${project.title}".`,
          )}
        >
          Minta yang serupa lewat WhatsApp
        </WhatsAppLink>
      </ClosingBand>
    </main>
  );
}
