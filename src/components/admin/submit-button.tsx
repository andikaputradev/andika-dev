import type { ComponentProps, ReactNode } from 'react';
import { Button } from '@/components/ui/button';

export function SubmitButton({
  pending,
  children,
  ...props
}: Omit<ComponentProps<typeof Button>, 'type'> & { pending: boolean; children: ReactNode }) {
  return (
    <Button type="submit" aria-busy={pending} disabled={pending} {...props}>
      {pending ? 'Memproses' : children}
    </Button>
  );
}
