import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { EmptyState, PageHeader, Panel } from '@/components/admin/page-header';
import { Pagination } from '@/components/admin/pagination';
import { Button } from '@/components/ui/button';
import { TRASH_RETENTION_DAYS } from '@/features/content/entities';
import { loadMediaList, mediaListHref } from '@/lib/list-params';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';
import { MediaFilters } from '../../_ui/media/media-filters';
import { LibraryUploader, MediaLibrary } from '../../_ui/media/media-library';
import { UsageMeterView } from '../../_ui/usage-meter';

export const metadata: Metadata = { title: 'Media' };

export default async function MediaPage({ searchParams }: PageProps<'/admin/media'>) {
  await requireOwner();
  const params = await loadMediaList(searchParams);
  const { config, services } = getContainer();
  const [list, meter] = await Promise.all([
    services.media.list({
      q: params.q.slice(0, 100),
      kind: params.tipe,
      usage: params.pakai,
      missingAlt: params.tanpaAlt,
      trash: params.sampah,
      sort: params.urut,
      page: params.page,
      pageSize: params.per,
    }),
    services.media.usageMeter(),
  ]);
  const trash = params.sampah;
  return (
    <>
      <PageHeader
        title={trash ? 'Sampah media' : 'Media'}
        crumbs={trash ? [{ label: 'Media', href: '/admin/media' }] : []}
        description={
          trash
            ? `Media tak terpakai di Sampah dihapus permanen setelah ${TRASH_RETENTION_DAYS} hari.`
            : undefined
        }
        actions={
          trash ? (
            <Button asChild variant="outline">
              <Link href={'/admin/media'}>Kembali ke pustaka</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link href={mediaListHref('/admin/media', { sampah: true }) as Route}>Sampah</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={'/admin/media/kesehatan'}>Kesehatan media</Link>
              </Button>
            </>
          )
        }
      />
      {trash ? null : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <LibraryUploader videoEnabled={config.media.videoEnabled} />
          <Panel title="Pemakaian Cloudinary">
            <UsageMeterView meter={meter} />
          </Panel>
        </div>
      )}
      <MediaFilters key={params.q} />
      {list.items.length === 0 ? (
        <EmptyState title={trash ? 'Sampah media kosong' : 'Tidak ada media yang cocok'}>
          {trash ? 'Tidak ada media yang menunggu dihapus.' : 'Unggah gambar atau ubah saringan.'}
        </EmptyState>
      ) : (
        <>
          <MediaLibrary
            key={`${list.page}-${String(trash)}`}
            items={list.items}
            trash={trash}
            layout={params.tampil}
          />
          <Pagination
            page={list.page}
            pageCount={list.pageCount}
            total={list.total}
            noun="media"
            hrefFor={(page) => mediaListHref('/admin/media', { ...params, page })}
          />
        </>
      )}
    </>
  );
}
