import { listPagePath } from '@/lib/routes';
import { SiteLink } from './site-link';

const linkClass = 'inline-flex min-h-11 min-w-11 items-center justify-center px-2';

export function Pagination({
  base,
  page,
  pageCount,
}: Readonly<{ base: string; page: number; pageCount: number }>) {
  if (pageCount < 2) return null;
  return (
    <nav aria-label="Halaman daftar">
      <ul className="flex flex-wrap items-center gap-x-2">
        {page === 1 ? null : (
          <li>
            <SiteLink
              href={listPagePath(base, page - 1)}
              rel="prev"
              className={`${linkClass} text-link underline`}
            >
              Sebelumnya
            </SiteLink>
          </li>
        )}
        {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
          <li key={number}>
            {number === page ? (
              <span aria-current="page" className={`${linkClass} font-bold`}>
                <span className="sr-only">Halaman </span>
                {number}
              </span>
            ) : (
              <SiteLink
                href={listPagePath(base, number)}
                className={`${linkClass} text-link underline`}
              >
                <span className="sr-only">Halaman </span>
                {number}
              </SiteLink>
            )}
          </li>
        ))}
        {page === pageCount ? null : (
          <li>
            <SiteLink
              href={listPagePath(base, page + 1)}
              rel="next"
              className={`${linkClass} text-link underline`}
            >
              Berikutnya
            </SiteLink>
          </li>
        )}
      </ul>
    </nav>
  );
}
