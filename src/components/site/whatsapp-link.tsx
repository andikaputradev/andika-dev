import { MessageCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function WhatsAppLink({
  href,
  children,
  className,
}: Readonly<{ href: string; children: ReactNode; className?: string }>) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn('cta cta-whatsapp cut-plate outlined cut-sm', className)}
    >
      <MessageCircle aria-hidden="true" className="icon-sharp" />
      {children}
    </a>
  );
}
