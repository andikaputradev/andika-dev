import type { ContentInputs } from '@/features/content/inputs';
import { publicClientName, type ProjectInput } from '@/features/projects/schemas';
import type { TestimonialInput } from '@/features/testimonials/schemas';

type PublicTestimonial = Pick<
  TestimonialInput,
  | 'authorName'
  | 'authorRole'
  | 'authorOrganization'
  | 'quote'
  | 'rating'
  | 'sourceKind'
  | 'projectId'
>;

type InternalProjectField =
  | 'clientName'
  | 'clientDisplayConsent'
  | 'clientConsentDate'
  | 'clientConsentNote'
  | 'ownershipType'
  | 'publicationPermission'
  | 'permissionDate'
  | 'permissionNote'
  | 'results';

type PublicProject = Omit<ProjectInput, InternalProjectField> & {
  clientLabel: string;
  results: { label: string; value: string }[];
};

export type PublicContents = Omit<ContentInputs, 'testimonial' | 'project'> & {
  testimonial: PublicTestimonial;
  project: PublicProject;
};

function publicTestimonial(input: TestimonialInput): PublicTestimonial {
  return {
    authorName: input.authorName,
    authorRole: input.authorRole,
    authorOrganization: input.authorOrganization,
    quote: input.quote,
    rating: input.rating,
    sourceKind: input.sourceKind,
    projectId: input.projectId,
  };
}

function publicProject(input: ProjectInput): PublicProject {
  return {
    title: input.title,
    slug: input.slug,
    categoryLabel: input.categoryLabel,
    serviceCategory: input.serviceCategory,
    summary: input.summary,
    problem: input.problem,
    solution: input.solution,
    results: input.results.map(({ label, value }) => ({ label, value })),
    techStack: input.techStack,
    sourceUrl: input.sourceUrl,
    liveUrl: input.liveUrl,
    serviceId: input.serviceId,
    coverMediaId: input.coverMediaId,
    gallery: input.gallery,
    clientLabel: publicClientName(input),
    sortOrder: input.sortOrder,
    seoTitle: input.seoTitle,
    seoDescription: input.seoDescription,
    canonicalUrl: input.canonicalUrl,
    noindex: input.noindex,
    ogMediaId: input.ogMediaId,
  };
}

const same = <Value>(value: Value): Value => value;

export const toPublicContent: {
  [Entity in keyof ContentInputs]: (input: ContentInputs[Entity]) => PublicContents[Entity];
} = {
  service: same,
  product: same,
  article: same,
  faq: same,
  page: same,
  testimonial: publicTestimonial,
  project: publicProject,
};
