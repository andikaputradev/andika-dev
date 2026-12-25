import { Feed } from 'feed';
import type { ArticleDto } from '@/features/content/dto';
import { absoluteUrl } from '@/lib/seo/metadata';
import type { SiteContext } from '@/lib/seo/site-context';

export const FEED_PATH = '/blog/rss.xml';

interface FeedCopy {
  title: string;
  description: string;
}

export function articleFeed(
  site: Pick<SiteContext, 'origin' | 'name'>,
  copy: FeedCopy,
  articles: readonly ArticleDto[],
): string {
  const updated = articles
    .map(({ updatedAt }) => updatedAt)
    .sort()
    .at(-1);
  const feed = new Feed({
    title: `${copy.title} | ${site.name}`,
    description: copy.description,
    id: absoluteUrl(site.origin, '/blog'),
    link: absoluteUrl(site.origin, '/blog'),
    language: 'id',
    generator: false,
    feedLinks: { rss: absoluteUrl(site.origin, FEED_PATH) },
    ...(updated === undefined ? {} : { updated: new Date(updated) }),
  });
  for (const article of articles) {
    const link = absoluteUrl(site.origin, article.path);
    feed.addItem({
      title: article.title,
      id: link,
      link,
      description: article.excerpt,
      date: new Date(article.publishedAt),
      ...(article.category === null ? {} : { category: [{ name: article.category.name }] }),
    });
  }
  return feed.rss2();
}
