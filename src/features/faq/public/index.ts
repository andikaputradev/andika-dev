import 'server-only';
import { cacheTags } from '@/lib/routes';
import { getContainer } from '@/server/app-container';
import { cachedRead } from '@/server/cache/cached-read';

export const getFaqGroups = cachedRead('faq-kelompok', [cacheTags.entity('faq')], () =>
  getContainer().services.publicSite.faqGroups(),
);
