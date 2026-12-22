'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { StatusBadge } from '@/components/admin/badge';
import { useNotices } from '@/components/admin/notices';
import { moveItem, SortableList } from '@/components/admin/sortable-list';
import { Button } from '@/components/ui/button';
import type { ContentStatus } from '@/features/content/entities';
import { callAction } from '@/lib/call-action';
import type { ContentEntity } from '@/lib/routes';
import { reorderContent } from '../_actions/content';
import { useLeaveGuard } from './use-leave-guard';

interface OrderItem {
  id: string;
  title: string;
  note: string | null;
  status: ContentStatus;
}

export function OrderEditor({
  entity,
  initial,
}: Readonly<{ entity: ContentEntity; initial: readonly OrderItem[] }>) {
  const router = useRouter();
  const { notify, fail } = useNotices();
  const [items, setItems] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [pending, setPending] = useState(false);
  const dirty = items.some((item, index) => item.id !== saved[index]?.id);
  const guard = useLeaveGuard(dirty);

  async function save() {
    setPending(true);
    const result = await callAction(() =>
      reorderContent({ entity, ids: items.map((item) => item.id) }),
    );
    setPending(false);
    if (!result.ok) {
      fail(result.error);
      return;
    }
    setSaved(items);
    notify('Urutan disimpan.');
    router.refresh();
  }

  return (
    <div className="grid gap-4">
      {guard}
      <SortableList
        items={items}
        label="Urutan tampil"
        idOf={(item) => item.id}
        nameOf={(item) => item.title}
        onMove={(from, to) => {
          setItems((current) => moveItem(current, from, to));
        }}
      >
        {(item) => (
          <div className="flex min-h-11 flex-wrap items-center gap-3">
            <span className="font-semibold">{item.title}</span>
            {item.note === null ? null : (
              <span className="text-sm text-ink-muted">{item.note}</span>
            )}
            <StatusBadge status={item.status} />
          </div>
        )}
      </SortableList>
      <Button
        type="button"
        className="justify-self-start"
        disabled={!dirty || pending}
        aria-busy={pending}
        onClick={() => {
          void save();
        }}
      >
        {pending ? 'Menyimpan' : 'Simpan urutan'}
      </Button>
    </div>
  );
}
