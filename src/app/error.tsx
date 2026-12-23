'use client';

import { ErrorView } from '@/components/error-view';
import { ThemeRoot } from '@/components/providers/theme-root';

export default function RootError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ThemeRoot>
      <ErrorView {...props} />
    </ThemeRoot>
  );
}
