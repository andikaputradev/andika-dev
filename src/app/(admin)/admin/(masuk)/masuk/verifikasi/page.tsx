import type { Metadata } from 'next';
import { returnPath } from '@/lib/return-path';
import { VerifyForm } from '../../../_ui/verify-form';

export const metadata: Metadata = { title: 'Verifikasi masuk' };

export default async function VerifyPage({ searchParams }: PageProps<'/admin/masuk/verifikasi'>) {
  return (
    <>
      <h1 className="text-2xl font-bold">Verifikasi masuk</h1>
      <VerifyForm target={returnPath((await searchParams)['lanjut'])} />
    </>
  );
}
