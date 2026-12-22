import type { ReactNode } from 'react';
import { statusLabels, type ContentStatus } from '@/features/content/entities';
import { cn } from '@/lib/utils';

const tones = {
  neutral: 'border-line-soft text-ink',
  success: 'border-success text-success',
  warning: 'border-signal bg-signal text-signal-ink',
  danger: 'border-danger text-danger',
  info: 'border-action text-link',
} as const;

export function Badge({
  tone = 'neutral',
  children,
}: Readonly<{ tone?: keyof typeof tones; children: ReactNode }>) {
  return (
    <span
      className={cn(
        'inline-flex min-h-6 items-center rounded-sm border-2 px-2 text-xs font-semibold whitespace-nowrap',
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

const statusTones: Record<ContentStatus, keyof typeof tones> = {
  draft: 'neutral',
  scheduled: 'info',
  published: 'success',
  archived: 'neutral',
};

export function StatusBadge({
  status,
  trashed = false,
}: Readonly<{ status: ContentStatus; trashed?: boolean }>) {
  return trashed ? (
    <Badge tone="danger">Di Sampah</Badge>
  ) : (
    <Badge tone={statusTones[status]}>{statusLabels[status]}</Badge>
  );
}
