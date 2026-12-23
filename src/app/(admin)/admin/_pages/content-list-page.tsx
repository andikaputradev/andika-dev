import { Trash2 } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import type { SearchParams } from 'nuqs/server';
import { EmptyState, PageHeader } from '@/components/admin/page-header';
import { Pagination } from '@/components/admin/pagination';
import { Button } from '@/components/ui/button';
import {
  entityInfo,
  serviceCategoryLabels,
  TRASH_RETENTION_DAYS,
} from '@/features/content/entities';
import { contentListHref, loadContentList } from '@/lib/list-params';
import type { ContentEntity } from '@/lib/routes';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';
import { ContentFilters } from '../_ui/content-filters';
import { ContentTable } from '../_ui/content-table';

function readableNote(note: string | null): string | null {
  return note !== null && note in serviceCategoryLabels
    ? serviceCategoryLabels[note as keyof typeof serviceCategoryLabels]
    : note;
}

export async function ContentListPage({
  entity,
  searchParams,
}: Readonly<{ entity: ContentEntity; searchParams: Promise<SearchParams> }>) {
  await requireOwner();
  const info = entityInfo[entity];
  const params = await loadContentList(searchParams);
  const list = await getContainer().services.content.list(entity, {
    q: params.q.slice(0, 100),
    status: params.status,
    trash: params.sampah,
    sort: params.urut,
    direction: params.arah,
    page: params.page,
    pageSize: params.per,
  });
  const href = (patch: Partial<typeof params>) =>
    contentListHref(info.adminPath, { ...params, ...patch });
  const sortHref = (sort: 'title' | 'published' | 'updated') =>
    href({
      urut: sort,
      arah:
        params.urut === sort
          ? params.arah === 'asc'
            ? 'desc'
            : 'asc'
          : sort === 'title'
            ? 'asc'
            : 'desc',
      page: 1,
    });
  const filtered = params.q !== '' || params.status !== null;
  const orderable = entity !== 'article';

  return (
    <>
      <PageHeader
        title={params.sampah ? `Sampah ${info.plural}` : info.plural}
        crumbs={params.sampah ? [{ label: info.plural, href: info.adminPath }] : []}
        description={
          params.sampah
            ? `Konten di Sampah dihapus permanen otomatis setelah ${TRASH_RETENTION_DAYS} hari.`
            : undefined
        }
        actions={
          params.sampah ? (
            <Button asChild variant="outline">
              <Link href={info.adminPath as Route}>Kembali ke daftar</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link href={contentListHref(info.adminPath, { sampah: true }) as Route}>
                  <Trash2 aria-hidden="true" />
                  Sampah
                </Link>
              </Button>
              {orderable ? (
                <Button asChild variant="outline">
                  <Link href={`${info.adminPath}/urutan` as Route}>Atur urutan</Link>
                </Button>
              ) : null}
              <Button asChild>
                <Link href={`${info.adminPath}/baru` as Route}>Tambah {info.label}</Link>
              </Button>
            </>
          )
        }
      />
      <ContentFilters key={params.q} sortable={orderable} />
      {list.items.length === 0 ? (
        <EmptyState
          title={
            filtered
              ? 'Tidak ada yang cocok dengan saringan'
              : params.sampah
                ? 'Sampah kosong'
                : `Belum ada ${info.label.toLowerCase()}`
          }
          action={
            filtered ? (
              <Button asChild variant="outline">
                <Link href={contentListHref(info.adminPath, { sampah: params.sampah }) as Route}>
                  Hapus saringan
                </Link>
              </Button>
            ) : params.sampah ? undefined : (
              <Button asChild>
                <Link href={`${info.adminPath}/baru` as Route}>Tambah {info.label}</Link>
              </Button>
            )
          }
        />
      ) : (
        <>
          <ContentTable
            key={`${params.page}-${String(params.sampah)}`}
            entity={entity}
            trash={params.sampah}
            sort={params.urut}
            direction={params.arah}
            sortHrefs={{
              title: sortHref('title'),
              published: sortHref('published'),
              updated: sortHref('updated'),
            }}
            rows={list.items.map((item) => ({
              id: item.id,
              title: item.title,
              slug: item.slug,
              note: readableNote(item.note),
              status: item.status,
              publishedAt: item.publishedAt,
              updatedAt: item.updatedAt,
              version: item.version,
            }))}
          />
          <Pagination
            page={list.page}
            pageCount={list.pageCount}
            total={list.total}
            noun={info.label.toLowerCase()}
            hrefFor={(page) => href({ page })}
          />
        </>
      )}
    </>
  );
}
