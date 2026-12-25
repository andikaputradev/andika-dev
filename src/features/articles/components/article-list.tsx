import { DateText } from '@/components/site/date-text';
import { SiteLink } from '@/components/site/site-link';
import type { ArticleDto } from '@/features/content/dto';

export function ArticleList({
  items,
  heading: Heading = 'h2',
}: Readonly<{ items: readonly ArticleDto[]; heading?: 'h2' | 'h3' }>) {
  return (
    <ul>
      {items.map((article) => (
        <li key={article.path} className="grid gap-2 border-t-2 border-line py-6">
          <Heading className="type-h3">
            <SiteLink href={article.path} className="text-link underline">
              {article.title}
            </SiteLink>
          </Heading>
          <p className="type-body">{article.excerpt}</p>
          <p className="text-sm text-ink-muted">
            <DateText value={article.publishedAt} />, {article.readingMinutes} menit baca
          </p>
        </li>
      ))}
    </ul>
  );
}
