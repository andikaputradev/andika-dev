import type { Crumb } from '@/lib/seo/json-ld';
import { SiteLink } from './site-link';

export function Breadcrumbs({ crumbs }: Readonly<{ crumbs: readonly Crumb[] }>) {
  return (
    <nav aria-label="Jejak halaman">
      <ol className="crumbs flex flex-wrap items-center text-sm">
        {crumbs.map(({ name, path }, index) => (
          <li key={path}>
            {index === crumbs.length - 1 ? (
              <span aria-current="page" className="text-ink-muted">
                {name}
              </span>
            ) : (
              <SiteLink
                href={path}
                className="inline-flex min-h-6 items-center text-link underline"
              >
                {name}
              </SiteLink>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
