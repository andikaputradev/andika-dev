import type { Route } from 'next';
import Link from 'next/link';

export function Pagination({
  page,
  pageCount,
  total,
  noun,
  hrefFor,
}: Readonly<{
  page: number;
  pageCount: number;
  total: number;
  noun: string;
  hrefFor: (page: number) => string;
}>) {
  const link = (target: number, label: string) =>
    target < 1 || target > pageCount ? (
      <span className="inline-flex h-11 items-center px-3 text-ink-muted">{label}</span>
    ) : (
      <Link
        href={hrefFor(target) as Route}
        className="inline-flex h-11 items-center rounded-md border-2 border-line px-3 font-semibold"
      >
        {label}
      </Link>
    );
  return (
    <nav aria-label="Halaman daftar" className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-ink-muted">
        {total} {noun}, halaman {page} dari {pageCount}
      </p>
      {pageCount > 1 ? (
        <div className="flex gap-2">
          {link(page - 1, 'Sebelumnya')}
          {link(page + 1, 'Berikutnya')}
        </div>
      ) : null}
    </nav>
  );
}

export function SortHeader({
  label,
  active,
  direction,
  href,
}: Readonly<{ label: string; active: boolean; direction: 'asc' | 'desc'; href: string }>) {
  const state = active ? (direction === 'asc' ? 'ascending' : 'descending') : 'none';
  return (
    <th scope="col" aria-sort={state} className="px-3 py-2 text-start">
      <Link href={href as Route} className="inline-flex min-h-6 items-center gap-1 font-semibold">
        {label}
        <span aria-hidden="true">{active ? (direction === 'asc' ? '↑' : '↓') : '↕'}</span>
      </Link>
    </th>
  );
}
