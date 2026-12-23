import { articlesCopy } from '@/content/articles';
import { contactCopy } from '@/content/contact';
import { faqCopy } from '@/content/faq';
import { homeCopy } from '@/content/home';
import { portfolioCopy } from '@/content/portfolio';
import { pricingCopy } from '@/content/pricing';
import { servicesCopy } from '@/content/services';
import { testimonialsCopy } from '@/content/testimonials';
import { getArchive, getArticle } from '@/features/articles/public';
import { getPage } from '@/features/pages/public';
import { getProject } from '@/features/projects/public';
import { getService } from '@/features/services/public';
import { siteOpen } from '@/features/site/public';
import { CONTACT_PATH, parseDetailPath, THANK_YOU_PATH } from '@/lib/routes';

export interface CardCopy {
  section: string;
  title: string;
}

const hubs: Readonly<Record<string, CardCopy>> = {
  '/jasa': { section: 'Jasa', title: servicesCopy.title },
  '/harga': { section: 'Harga', title: pricingCopy.title },
  '/portofolio': { section: 'Portofolio', title: portfolioCopy.title },
  '/blog': { section: 'Blog', title: articlesCopy.title },
  '/testimoni': { section: 'Testimoni', title: testimonialsCopy.title },
  '/faq': { section: 'FAQ', title: faqCopy.title },
  [CONTACT_PATH]: { section: 'Kontak', title: contactCopy.title },
  [THANK_YOU_PATH]: { section: 'Kontak', title: contactCopy.title },
};

async function termCopy(path: string): Promise<CardCopy | null> {
  const [, kind, slug] = /^\/blog\/(kategori|tag)\/([a-z0-9-]+)$/.exec(path) ?? [];
  if (kind === undefined || slug === undefined) return null;
  const archive = await getArchive(kind === 'tag' ? 'tag' : 'category', slug, 1);
  return archive === null
    ? null
    : { section: 'Blog', title: `Tulisan tentang ${archive.term.name}` };
}

async function detailCopy(path: string): Promise<CardCopy | null> {
  const target = parseDetailPath(path);
  switch (target?.entity) {
    case 'service': {
      const service = await getService(target.slug);
      return service && { section: 'Jasa', title: service.headline };
    }
    case 'project': {
      const project = await getProject(target.slug);
      return project && { section: 'Portofolio', title: project.title };
    }
    case 'article': {
      const article = await getArticle(target.slug);
      return article && { section: 'Blog', title: article.title };
    }
    case 'page': {
      const page = await getPage(target.slug);
      return page && { section: 'Info', title: page.title };
    }
    default:
      return null;
  }
}

export async function cardCopy(path: string): Promise<CardCopy | null> {
  if (path === '/') return { section: 'Website dan aplikasi', title: homeCopy.title };
  if (!siteOpen) return null;
  return hubs[path] ?? (await termCopy(path)) ?? (await detailCopy(path));
}
