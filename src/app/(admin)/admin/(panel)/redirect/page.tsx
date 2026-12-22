import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/page-header';
import { Pagination } from '@/components/admin/pagination';
import { loadRedirectList, redirectListHref } from '@/lib/list-params';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';
import { RedirectImport } from '../../_ui/redirect-import';
import { RedirectFilters, RedirectManager } from '../../_ui/redirect-manager';

export const metadata: Metadata = { title: 'Redirect' };

export default async function RedirectPage({ searchParams }: PageProps<'/admin/redirect'>) {
  await requireOwner();
  const params = await loadRedirectList(searchParams);
  const list = await getContainer().services.redirects.list({
    q: params.q.slice(0, 200),
    source: params.sumber,
    sort: params.urut,
    direction: params.arah,
    page: params.page,
    pageSize: params.per,
  });
  return (
    <>
      <PageHeader
        title="Redirect"
        description="Mengarahkan alamat lama ke halaman yang benar agar tautan dan peringkat pencarian tidak hilang."
      />
      <RedirectFilters key={params.q} />
      <RedirectManager
        key={list.page}
        rows={list.items.map(
          ({ id, fromPath, toPath, statusCode, source, version, updatedAt }) => ({
            id,
            fromPath,
            toPath,
            statusCode,
            source,
            version,
            updatedAt,
          }),
        )}
      />
      {list.total === 0 ? null : (
        <Pagination
          page={list.page}
          pageCount={list.pageCount}
          total={list.total}
          noun="redirect"
          hrefFor={(page) => redirectListHref('/admin/redirect', { ...params, page })}
        />
      )}
      <RedirectImport />
    </>
  );
}
