'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useNotices } from '@/components/admin/notices';
import { Button } from '@/components/ui/button';
import { callAction } from '@/lib/call-action';
import { runJobNow } from '../_actions/settings';

export function RunJobButton({
  job,
  label,
}: Readonly<{ job: Parameters<typeof runJobNow>[0]['job']; label: string }>) {
  const router = useRouter();
  const { notify, fail } = useNotices();
  const [pending, setPending] = useState(false);

  async function run() {
    setPending(true);
    const result = await callAction(() => runJobNow({ job }));
    setPending(false);
    if (!result.ok) fail(result.error);
    else if (result.data.status === 'failed') fail('Pekerjaan gagal. Periksa log server.');
    else if (result.data.status === 'skipped') fail('Pekerjaan yang sama sedang berjalan.');
    else notify('Pekerjaan selesai.');
    router.refresh();
  }

  return (
    <Button
      type="button"
      variant="outline"
      disabled={pending}
      onClick={() => {
        void run();
      }}
    >
      {pending ? 'Menjalankan' : label}
    </Button>
  );
}
