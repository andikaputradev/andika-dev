'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useNotices } from '@/components/admin/notices';
import { Button } from '@/components/ui/button';
import { callAction } from '@/lib/call-action';
import { retryLeadNotifications } from '../../_actions/leads';

export function RetryNotifications() {
  const router = useRouter();
  const { notify, fail } = useNotices();
  const [pending, setPending] = useState(false);

  async function retry() {
    setPending(true);
    const result = await callAction(() => retryLeadNotifications({}));
    setPending(false);
    if (result.ok) {
      const { requeued, sent } = result.data;
      notify(`${sent} dari ${requeued} notifikasi terkirim.`);
    } else {
      fail(result.error);
    }
    router.refresh();
  }

  return (
    <Button
      type="button"
      variant="outline"
      disabled={pending}
      className="justify-self-start"
      onClick={() => {
        void retry();
      }}
    >
      Kirim ulang yang gagal
    </Button>
  );
}
