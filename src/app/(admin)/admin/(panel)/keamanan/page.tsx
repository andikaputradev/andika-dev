import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { Badge } from '@/components/admin/badge';
import { PageHeader, Panel } from '@/components/admin/page-header';
import { auditListHref } from '@/lib/list-params';
import { formatDateTime } from '@/lib/time';
import { requireOwner } from '@/server/auth/session';
import { BackupCodesPanel, PasswordPanel, RevokeSessionsButton } from '../../_ui/account-security';

export const metadata: Metadata = { title: 'Keamanan akun' };

export default async function SecurityPage() {
  const session = await requireOwner();
  return (
    <>
      <PageHeader title="Keamanan akun" />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title="Sesi">
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2">
            <dt className="text-ink-muted">Akun</dt>
            <dd className="break-all">{session.email}</dd>
            <dt className="text-ink-muted">Autentikator</dt>
            <dd>
              <Badge tone="success">Aktif</Badge>
            </dd>
            <dt className="text-ink-muted">Sesi ini berakhir</dt>
            <dd>{formatDateTime(session.expiresAt)}</dd>
          </dl>
          <RevokeSessionsButton />
          <Link
            href={auditListHref('/admin/log', { entitas: 'auth' }) as Route}
            className="inline-block min-h-6 underline"
          >
            Lihat riwayat masuk
          </Link>
        </Panel>
        <PasswordPanel />
        <BackupCodesPanel />
      </div>
    </>
  );
}
