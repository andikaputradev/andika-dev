'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ErrorSummary } from '@/components/admin/error-summary';
import { TextField } from '@/components/admin/fields';
import { SubmitButton } from '@/components/admin/submit-button';
import { useSubmit } from '@/components/admin/use-submit';
import { Button } from '@/components/ui/button';
import { verifyBackupCode, verifyTotp } from '../_actions/auth';

export function VerifyForm({ target }: Readonly<{ target: string }>) {
  const router = useRouter();
  const [mode, setMode] = useState<'totp' | 'backup'>('totp');
  const [code, setCode] = useState('');
  const { errors, attempt, pending, submit } = useSubmit();
  const totp = mode === 'totp';
  const label = totp ? 'Kode autentikator' : 'Kode pemulihan';

  return (
    <form
      noValidate
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(
          () => (totp ? verifyTotp({ code }) : verifyBackupCode({ code })),
          () => {
            router.replace(target as Route);
          },
        );
      }}
    >
      <ErrorSummary errors={errors} focusKey={attempt} labels={() => label} />
      <TextField
        name="code"
        label={label}
        hint={
          totp
            ? 'Enam angka dari aplikasi autentikator.'
            : 'Setiap kode pemulihan hanya dapat dipakai satu kali.'
        }
        autoComplete={totp ? 'one-time-code' : 'off'}
        inputMode={totp ? 'numeric' : 'text'}
        required
        value={code}
        errors={errors['code']}
        onChange={setCode}
      />
      <SubmitButton pending={pending}>Verifikasi</SubmitButton>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setMode(totp ? 'backup' : 'totp');
            setCode('');
          }}
        >
          {totp ? 'Pakai kode pemulihan' : 'Pakai autentikator'}
        </Button>
        <Link href="/admin/masuk" className="inline-flex min-h-11 items-center">
          Ulangi dari awal
        </Link>
      </div>
    </form>
  );
}
