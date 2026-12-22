import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { currentSession } from '@/server/auth/session';
import { EnrollForm } from '../../../_ui/enroll-form';

export const metadata: Metadata = { title: 'Aktifkan autentikator' };

export default async function EnrollPage() {
  const session = await currentSession();
  if (session === undefined) redirect('/admin/masuk');
  if (session.twoFactorEnabled) redirect('/admin');
  return (
    <>
      <div className="grid gap-2">
        <h1 className="text-2xl font-bold">Aktifkan autentikator</h1>
        <p className="text-ink-muted">
          Panel admin baru terbuka setelah akun dilindungi aplikasi autentikator (TOTP).
        </p>
      </div>
      <EnrollForm />
    </>
  );
}
