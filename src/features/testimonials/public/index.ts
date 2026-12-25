import 'server-only';
import { cacheTags } from '@/lib/routes';
import { getContainer } from '@/server/app-container';
import { cachedRead } from '@/server/cache/cached-read';

export const getTestimonials = cachedRead(
  'testimoni',
  [cacheTags.entity('testimonial'), cacheTags.entity('project'), cacheTags.settings],
  () => getContainer().services.publicSite.testimonials(),
);
