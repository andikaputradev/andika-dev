import type { LinkDto, ProjectDto } from '@/features/content/dto';

const FILTER_PARAM = 'layanan';

export interface ProjectFilter {
  slug: string;
  name: string;
  href: string;
}

const slugOf = ({ path }: LinkDto) => path.split('/').at(-1) ?? '';

export function projectFilters(projects: readonly ProjectDto[]): ProjectFilter[] {
  const bySlug = new Map<string, ProjectFilter>();
  for (const { service } of projects) {
    if (service === null) continue;
    const slug = slugOf(service);
    bySlug.set(slug, { slug, name: service.name, href: `/portofolio?${FILTER_PARAM}=${slug}` });
  }
  return [...bySlug.values()];
}

export function projectsFor(projects: readonly ProjectDto[], slug: string): ProjectDto[] {
  return projects.filter(({ service }) => service !== null && slugOf(service) === slug);
}
