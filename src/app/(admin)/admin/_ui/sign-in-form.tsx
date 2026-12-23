'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ErrorSummary } from '@/components/admin/error-summary';
import { TextField } from '@/components/admin/fields';
import { SubmitButton } from '@/components/admin/submit-button';
import { useSubmit } from '@/components/admin/use-submit';
import { signIn } from '../_actions/auth';

const labels: Record<string, string> = { email: 'Email', password: 'Kata sandi' };

export function SignInForm({ target }: Readonly<{ target: string }>) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { errors, attempt, pending, submit } = useSubmit();

  return (
    <form
      noValidate
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(
          () => signIn({ email, password }),
          ({ next }) => {
            router.push(
              next === 'verify'
                ? (`/admin/masuk/verifikasi?lanjut=${encodeURIComponent(target)}` as Route)
                : '/admin/masuk/aktifkan',
            );
          },
        );
      }}
    >
      <ErrorSummary errors={errors} focusKey={attempt} labels={(field) => labels[field] ?? field} />
      <TextField
        name="email"
        label="Email"
        type="email"
        autoComplete="username"
        required
        value={email}
        errors={errors['email']}
        onChange={setEmail}
      />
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
      <SubmitButton pending={pending}>Masuk</SubmitButton>
    </form>
  );
}
