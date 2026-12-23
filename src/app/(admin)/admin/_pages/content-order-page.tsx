import { EmptyState, PageHeader } from '@/components/admin/page-header';
import { entityInfo } from '@/features/content/entities';
import type { ContentEntity } from '@/lib/routes';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';
import { OrderEditor } from '../_ui/order-editor';

const ORDER_LIMIT = 100;

export async function ContentOrderPage({ entity }: Readonly<{ entity: ContentEntity }>) {
  await requireOwner();
  const info = entityInfo[entity];
  const list = await getContainer().services.content.list(entity, {
    q: '',
    status: null,
    trash: false,
    sort: 'order',
    direction: 'asc',
    page: 1,
    pageSize: ORDER_LIMIT,
  });
  return (
    <>
      <PageHeader
        title={`Urutan ${info.plural}`}
        crumbs={[{ label: info.plural, href: info.adminPath }]}
        description={
          list.total > ORDER_LIMIT
            ? `Hanya ${ORDER_LIMIT} konten pertama yang ditampilkan. Atur sisanya lewat kolom Urutan pada formulir.`
            : 'Seret pegangannya, atau pakai tombol Naikkan dan Turunkan. Urutan berlaku setelah disimpan.'
        }
      />
      {list.items.length < 2 ? (
        <EmptyState title="Belum ada yang perlu diurutkan">
          Urutan dapat diatur setelah ada minimal dua konten.
        </EmptyState>
      ) : (
        <OrderEditor
          key={list.items.map(({ id, version }) => `${id}:${String(version)}`).join()}
          entity={entity}
          initial={list.items.map(({ id, version, title, note, status }) => ({
            id,
            version,
            title,
            note,
            status,
          }))}
        />
      )}
    </>
  );
}
