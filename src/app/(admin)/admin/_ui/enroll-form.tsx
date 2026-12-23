'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ErrorSummary } from '@/components/admin/error-summary';
import { CheckboxField, TextField } from '@/components/admin/fields';
import { QrCode } from '@/components/admin/qr-code';
import { BackupCodes } from '@/components/admin/secret-codes';
import { SubmitButton } from '@/components/admin/submit-button';
import { useSubmit } from '@/components/admin/use-submit';
import { confirmEnrollment, startEnrollment } from '../_actions/auth';

interface Enrollment {
  uri: string;
  secret: string;
  backupCodes: string[];
}

export function EnrollForm() {
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  return enrollment === null ? (
    <PasswordStep onReady={setEnrollment} />
  ) : (
    <CodeStep enrollment={enrollment} />
  );
}

function PasswordStep({ onReady }: Readonly<{ onReady: (value: Enrollment) => void }>) {
  const [password, setPassword] = useState('');
  const { errors, attempt, pending, submit } = useSubmit();
  return (
    <form
      noValidate
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(() => startEnrollment({ password }), onReady);
      }}
    >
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
      <SubmitButton pending={pending}>Lanjutkan</SubmitButton>
    </form>
  );
}

function CodeStep({ enrollment }: Readonly<{ enrollment: Enrollment }>) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [code, setCode] = useState('');
  const { errors, attempt, pending, submit } = useSubmit();
  return (
    <form
      noValidate
      className="grid gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(
          () => confirmEnrollment({ code }),
          () => {
            router.replace('/admin');
          },
        );
      }}
    >
      <section className="grid gap-3" aria-labelledby="langkah-pindai">
        <h2 id="langkah-pindai" className="text-lg font-bold">
          1. Pindai kode QR
        </h2>
        <QrCode value={enrollment.uri} label="Kode QR untuk aplikasi autentikator" />
        <p className="text-sm">
          Bila tidak dapat memindai, ketik kunci ini di aplikasi:{' '}
          <code className="font-mono break-all">{enrollment.secret}</code>
        </p>
      </section>
      <section className="grid gap-3" aria-labelledby="langkah-pemulihan">
        <h2 id="langkah-pemulihan" className="text-lg font-bold">
          2. Simpan kode pemulihan
        </h2>
        <p className="text-sm text-ink-muted">
          Kode ini hanya tampil sekarang. Simpan di pengelola kata sandi, bukan di percakapan atau
          email.
        </p>
        <BackupCodes codes={enrollment.backupCodes} />
        <CheckboxField
          name="saved"
          label="Kode pemulihan sudah saya simpan"
          value={saved}
          errors={undefined}
          onChange={setSaved}
        />
      </section>
      <section className="grid gap-4" aria-labelledby="langkah-kode">
        <h2 id="langkah-kode" className="text-lg font-bold">
          3. Masukkan kode dari aplikasi
        </h2>
        <ErrorSummary errors={errors} focusKey={attempt} labels={() => 'Kode autentikator'} />
        <TextField
          name="code"
          label="Kode autentikator"
          autoComplete="one-time-code"
          inputMode="numeric"
          required
          value={code}
          errors={errors['code']}
          onChange={setCode}
        />
        <SubmitButton pending={pending} disabled={pending || !saved}>
          Aktifkan autentikator
        </SubmitButton>
      </section>
    </form>
  );
}
