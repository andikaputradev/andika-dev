import type { Route } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

export interface Crumb {
  label: string;
  href: string;
}

export const PAGE_HEADING_ID = 'judul-halaman';

export function PageHeader({
  title,
  home = false,
  crumbs = [],
  description,
  badge,
  actions,
}: Readonly<{
  title: string;
  home?: boolean;
  crumbs?: readonly Crumb[];
  description?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
}>) {
  return (
    <header className="grid gap-3">
      {home ? null : (
        <nav aria-label="Remah roti">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            {[{ label: 'Dasbor', href: '/admin' }, ...crumbs].map((crumb) => (
              <li key={crumb.href} className="flex items-center gap-2">
                <Link href={crumb.href as Route} className="inline-flex min-h-6 items-center">
                  {crumb.label}
                </Link>
                <span aria-hidden="true">/</span>
              </li>
            ))}
            <li aria-current="page" className="max-w-lg truncate text-ink-muted">
              {title}
            </li>
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h1
            id={PAGE_HEADING_ID}
            tabIndex={-1}
            className="text-2xl font-bold break-words outline-none"
          >
            {title}
          </h1>
          {badge}
        </div>
        {actions === undefined ? null : <div className="flex flex-wrap gap-3">{actions}</div>}
      </div>
      {description === undefined ? null : <p className="type-body text-ink-muted">{description}</p>}
    </header>
  );
}

export function EmptyState({
  title,
  children,
  action,
}: Readonly<{ title: string; children?: ReactNode; action?: ReactNode }>) {
  return (
    <div className="grid justify-items-start gap-3 rounded-lg border-2 border-dashed border-line-soft p-6">
      <p className="text-lg font-bold">{title}</p>
      {children === undefined ? null : <div className="text-ink-muted">{children}</div>}
      {action}
    </div>
  );
}

export function Panel({
  title,
  children,
  actions,
  id,
}: Readonly<{ title: string; children: ReactNode; actions?: ReactNode; id?: string }>) {
  const headingId = id ?? `panel-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <section
      aria-labelledby={headingId}
      className="grid min-w-0 content-start gap-4 rounded-lg border-2 border-line-soft bg-surface p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={headingId} className="text-lg font-bold">
          {title}
        </h2>
        {actions}
      </div>
      {children}
    </section>
  );
}
