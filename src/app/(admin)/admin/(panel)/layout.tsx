import { NuqsAdapter } from 'nuqs/adapters/next/app';
import type { ReactNode } from 'react';
import { NoticeProvider } from '@/components/admin/notices';
import { requireOwner } from '@/server/auth/session';
import { AdminShell } from '../_ui/admin-shell';

export default async function PanelLayout({ children }: Readonly<{ children: ReactNode }>) {
  const session = await requireOwner();
  return (
    <NuqsAdapter>
      <NoticeProvider>
        <AdminShell ownerName={session.name}>{children}</AdminShell>
      </NoticeProvider>
    </NuqsAdapter>
  );
}
