import { articlesCopy } from '@/content/articles';
import { articleFeed } from '@/features/articles/feed';
import { getArticles } from '@/features/articles/public';
import { getSiteContext } from '@/features/site/public';

export const dynamic = 'force-static';
export const revalidate = 300;

export async function GET(): Promise<Response> {
  const { items } = await getArticles(1);
  if (items.length === 0) return new Response('Umpan belum tersedia.', { status: 404 });
  const site = await getSiteContext();
  const xml = articleFeed(
    site,
    { title: articlesCopy.title, description: articlesCopy.seo.description },
    items,
  );
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=3600',
    },
  });
}
