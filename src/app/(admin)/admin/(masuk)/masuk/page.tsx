import type { Route } from 'next';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { returnPath } from '@/lib/return-path';
import { currentSession } from '@/server/auth/session';
import { SignInForm } from '../../_ui/sign-in-form';

export const metadata: Metadata = { title: 'Masuk' };

export default async function SignInPage({ searchParams }: PageProps<'/admin/masuk'>) {
  const target = returnPath((await searchParams)['lanjut']);
  const session = await currentSession();
  if (session?.twoFactorEnabled === true) redirect(target as Route);
  return (
    <>
      <div className="grid gap-2">
        <h1 className="text-2xl font-bold">Masuk ke panel admin</h1>
        <p className="text-ink-muted">
          Hanya untuk pemilik situs. Setelah kata sandi, Anda diminta kode dari aplikasi
          autentikator.
        </p>
      </div>
      <SignInForm target={target} />
    </>
  );
}
