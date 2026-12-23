'use client';

import { useState } from 'react';
import { ErrorSummary } from '@/components/admin/error-summary';
import { TextField } from '@/components/admin/fields';
import { useNotices } from '@/components/admin/notices';
import { Panel } from '@/components/admin/page-header';
import { BackupCodes } from '@/components/admin/secret-codes';
import { SubmitButton } from '@/components/admin/submit-button';
import { useSubmit } from '@/components/admin/use-submit';
import { Button } from '@/components/ui/button';
import { callAction } from '@/lib/call-action';
import { createFormApi } from '@/lib/form';
import { changePassword, regenerateBackupCodes, revokeOtherSessions } from '../_actions/auth';

const emptyPasswords = { currentPassword: '', newPassword: '', repeatPassword: '' };
const passwordLabels: Readonly<Record<string, string>> = {
  currentPassword: 'Kata sandi saat ini',
  newPassword: 'Kata sandi baru',
  repeatPassword: 'Ulangi kata sandi baru',
};

export function PasswordPanel() {
  const { notify } = useNotices();
  const { errors, attempt, pending, submit } = useSubmit();
  const [value, setValue] = useState(emptyPasswords);
  const form = createFormApi(value, errors, setValue);
  return (
    <Panel title="Ganti kata sandi">
      <form
        noValidate
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          void submit(
            () => changePassword(value),
            () => {
              setValue(emptyPasswords);
              notify('Kata sandi diganti. Sesi di perangkat lain dikeluarkan.');
            },
          );
        }}
      >
        <ErrorSummary
          errors={errors}
          focusKey={attempt}
          labels={(field) => passwordLabels[field] ?? 'Kata sandi'}
        />
        <TextField
          {...form.text('currentPassword')}
          label="Kata sandi saat ini"
          type="password"
          autoComplete="current-password"
          required
        />
        <TextField
          {...form.text('newPassword')}
          label="Kata sandi baru"
          type="password"
          autoComplete="new-password"
          hint="Minimal 14 karakter. Pakai pengelola kata sandi."
          required
        />
        <TextField
          {...form.text('repeatPassword')}
          label="Ulangi kata sandi baru"
          type="password"
          autoComplete="new-password"
          required
        />
        <SubmitButton pending={pending}>Ganti kata sandi</SubmitButton>
      </form>
    </Panel>
  );
}

export function BackupCodesPanel() {
  const { errors, attempt, pending, submit } = useSubmit();
  const [password, setPassword] = useState('');
  const [codes, setCodes] = useState<string[] | null>(null);
  return (
    <Panel title="Kode pemulihan">
      {codes === null ? (
        <form
          noValidate
          className="grid gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            void submit(
              () => regenerateBackupCodes({ password }),
              (next) => {
                setPassword('');
                setCodes(next);
              },
            );
          }}
        >
          <p className="text-sm">
            Kode baru membatalkan seluruh kode lama. Lakukan bila kode lama hilang atau hampir
            habis.
          </p>
          <ErrorSummary errors={errors} focusKey={attempt} labels={() => 'Kata sandi'} />
          <TextField
            name="password"
            label="Kata sandi"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            errors={errors['password']}
            onChange={setPassword}
          />
          <SubmitButton pending={pending}>Buat kode pemulihan baru</SubmitButton>
        </form>
      ) : (
        <>
          <p role="status" className="text-sm">
            Kode baru hanya tampil sekarang. Simpan di pengelola kata sandi.
          </p>
          <BackupCodes codes={codes} />
          <Button
            type="button"
            variant="outline"
            className="justify-self-start"
            onClick={() => {
              setCodes(null);
            }}
          >
            Sudah saya simpan
          </Button>
        </>
      )}
    </Panel>
  );
}

export function RevokeSessionsButton() {
  const { notify, fail } = useNotices();
  const [pending, setPending] = useState(false);

  async function revoke() {
    setPending(true);
    const result = await callAction(() => revokeOtherSessions({}));
    setPending(false);
    if (result.ok) notify('Semua sesi lain dikeluarkan.');
    else fail(result.error);
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="justify-self-start"
      disabled={pending}
      onClick={() => {
        void revoke();
      }}
    >
      {pending ? 'Mengeluarkan' : 'Keluarkan sesi lain'}
    </Button>
  );
}
