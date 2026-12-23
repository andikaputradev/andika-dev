import { CloudinaryImage } from '@/components/media/cloudinary-image';
import { SiteLink } from '@/components/site/site-link';
import type { ProjectDto } from '@/features/content/dto';
import { PROJECT_COVER_SHAPE } from '@/features/projects/model';

export function ProjectCard({
  project,
  heading: Heading = 'h2',
  eager = false,
}: Readonly<{ project: ProjectDto; heading?: 'h2' | 'h3'; eager?: boolean }>) {
  return (
    <li className="cut-plate outlined cut-md grid content-start">
      {project.cover === null ? null : (
        <div className="border-b-2 border-line p-3">
          <CloudinaryImage
            asset={project.cover}
            shape={PROJECT_COVER_SHAPE}
            sizes="(min-width: 64rem) 36rem, (min-width: 48rem) 50vw, 100vw"
            className="h-auto w-full"
            eager={eager}
          />
        </div>
      )}
      <div className="grid gap-3 p-6">
        <p className="ap-tag justify-self-start">{project.categoryLabel}</p>
        <Heading className="type-h3">
          <SiteLink href={project.path} className="plate-link text-ink hover:underline">
            {project.title}
          </SiteLink>
        </Heading>
        <p className="type-body">{project.summary}</p>
        <p className="text-sm text-ink-muted">{project.clientLabel}</p>
      </div>
    </li>
  );
}
