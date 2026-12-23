import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { cardFonts, SocialCard } from '@/components/social/social-card';
import { getSiteContext } from '@/features/site/public';
import { cardSize, cardTitle, pagePathOfCard } from '@/lib/seo/social-card';
import { cardCopy } from './card-copy';

export const dynamic = 'force-static';
export const revalidate = 300;

const [titleFont, labelFont] = await Promise.all([
  readFile(join(process.cwd(), 'assets/og/archivo-judul.ttf')),
  readFile(join(process.cwd(), 'assets/og/archivo-label.ttf')),
]);

export function generateStaticParams(): { jalur: string[] }[] {
  return [];
}

export async function GET(
  _request: Request,
  { params }: RouteContext<'/kartu/[...jalur]'>,
): Promise<Response> {
  const path = pagePathOfCard((await params).jalur);
  const copy = path === null ? null : await cardCopy(path);
  if (copy === null) return new Response('Kartu tidak ditemukan.', { status: 404 });
  const site = await getSiteContext();
  const card = new ImageResponse(
    <SocialCard
      section={copy.section}
      title={cardTitle(copy.title, site.name)}
      brand={site.name}
      host={new URL(site.origin).host}
    />,
    {
      ...cardSize,
      fonts: [
        { name: cardFonts.title, data: titleFont, weight: 800, style: 'normal' },
        { name: cardFonts.label, data: labelFont, weight: 600, style: 'normal' },
      ],
    },
  );
  return new Response(await card.arrayBuffer(), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=3600',
    },
  });
}
