import type { z } from 'zod';
import { articleInputSchema, type ArticleInput } from '@/features/articles/schemas';
import { faqInputSchema, type FaqInput } from '@/features/faq/schemas';
import { pageInputSchema, type PageInput } from '@/features/pages/schemas';
import { productInputSchema, type ProductInput } from '@/features/products/schemas';
import { projectInputSchema, type ProjectInput } from '@/features/projects/schemas';
import { serviceInputSchema, type ServiceInput } from '@/features/services/schemas';
import { testimonialInputSchema, type TestimonialInput } from '@/features/testimonials/schemas';

export interface ContentInputs {
  service: ServiceInput;
  product: ProductInput;
  project: ProjectInput;
  article: ArticleInput;
  testimonial: TestimonialInput;
  faq: FaqInput;
  page: PageInput;
}

export const contentInputSchemas: {
  [Entity in keyof ContentInputs]: z.ZodType<ContentInputs[Entity]>;
} = {
  service: serviceInputSchema,
  product: productInputSchema,
  project: projectInputSchema,
  article: articleInputSchema,
  testimonial: testimonialInputSchema,
  faq: faqInputSchema,
  page: pageInputSchema,
};
