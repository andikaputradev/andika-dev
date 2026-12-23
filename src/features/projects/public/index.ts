import 'server-only';
import type { ProjectDetailDto } from '@/features/content/dto';
import { cacheTags, publicPathFor } from '@/lib/routes';
import { getContainer } from '@/server/app-container';
import { cachedRead } from '@/server/cache/cached-read';
import { draftPath } from '@/server/draft/draft-session';

const publicSite = () => getContainer().services.publicSite;
const tags = [
  cacheTags.entity('project'),
  cacheTags.entity('service'),
  cacheTags.media,
  cacheTags.settings,
];

export const getProjects = cachedRead('proyek', tags, () => publicSite().projects());

const visibleProject = cachedRead('proyek-rinci', tags, (slug: string) =>
  publicSite().project(slug),
);

export async function getProject(slug: string): Promise<ProjectDetailDto | null> {
  return (await draftPath()) === publicPathFor('project', slug)
    ? publicSite().project(slug, { draft: true })
    : visibleProject(slug);
}
