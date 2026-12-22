import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { StatusBadge } from '@/components/admin/badge';
import { EmptyState, PageHeader } from '@/components/admin/page-header';
import { entityInfo } from '@/features/content/entities';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';

export const metadata: Metadata = { title: 'Hasil pencarian' };

export default async function SearchPage({ searchParams }: PageProps<'/admin/cari'>) {
  await requireOwner();
  const raw = (await searchParams)['q'];
  const term = (typeof raw === 'string' ? raw : '').trim().slice(0, 100);
  const results = await getContainer().services.dashboard.search(term);
  return (
    <>
      <PageHeader
        title="Hasil pencarian"
        description={term === '' ? undefined : `${results.length} hasil untuk "${term}".`}
      />
      {results.length === 0 ? (
        <EmptyState title={term === '' ? 'Masukkan kata pencarian' : 'Tidak ada hasil'}>
          Pencarian mencakup judul dan slug layanan, produk, portofolio, artikel, testimoni, dan FAQ
          di luar Sampah.
        </EmptyState>
      ) : (
        <ul className="grid gap-3">
          {results.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-line-soft bg-surface p-3"
            >
              <span className="min-w-0">
                <Link
                  href={`${entityInfo[item.entity].adminPath}/${item.id}` as Route}
                  className="font-semibold break-words"
                >
                  {item.title}
                </Link>
                <span className="block text-sm break-all text-ink-muted">
                  {entityInfo[item.entity].label}
                  {item.slug === null ? '' : `, ${item.slug}`}
                </span>
              </span>
              <StatusBadge status={item.status} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
