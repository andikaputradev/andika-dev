import type { ContentInputs } from '@/features/content/inputs';
import { articleMapper } from './article-mapper';
import { faqMapper } from './faq-mapper';
import type { ContentMapper } from './mapping';
import { pageMapper } from './page-mapper';
import { productMapper } from './product-mapper';
import { projectMapper } from './project-mapper';
import { serviceMapper } from './service-mapper';
import { testimonialMapper } from './testimonial-mapper';

export const contentMappers: {
  [Entity in keyof ContentInputs]: ContentMapper<ContentInputs[Entity]>;
} = {
  service: serviceMapper,
  product: productMapper,
  project: projectMapper,
  article: articleMapper,
  testimonial: testimonialMapper,
  faq: faqMapper,
  page: pageMapper,
};
