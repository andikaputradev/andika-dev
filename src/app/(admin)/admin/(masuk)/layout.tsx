import type { ReactNode } from 'react';
import { LogoAp } from '@/components/brand/logo-ap';

export default function SignInLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <main
      id="konten-utama"
      className="mx-auto grid min-h-dvh max-w-md content-center gap-6 px-4 py-10"
    >
      <LogoAp className="h-12 w-auto justify-self-start" />
      {children}
    </main>
  );
}
