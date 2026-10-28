'use client';

import { ErrorView } from '@/components/error-view';
import './globals.css';

export default function GlobalError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="min-h-dvh font-sans antialiased">
        <ErrorView {...props} />
      </body>
    </html>
  );
}
