'use client';

import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  footer?: ReactNode;
  size?: 'normal' | 'wide';
  children?: ReactNode;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  footer,
  size = 'normal',
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog === null || !open) return;
    const previous = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby={`${id}-judul`}
      aria-describedby={description === undefined ? undefined : `${id}-uraian`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={cn(
        'm-auto max-h-[90dvh] w-11/12 overflow-y-auto rounded-lg border-2 border-line bg-surface p-0 text-ink backdrop:bg-(--tinta-950)/70',
        size === 'wide' ? 'max-w-5xl' : 'max-w-lg',
      )}
    >
      <div className="grid gap-4 p-5">
        <div className="flex items-start justify-between gap-4">
          <h2 id={`${id}-judul`} className="type-h3">
            {title}
          </h2>
          <Button type="button" variant="ghost" size="icon" aria-label="Tutup" onClick={onClose}>
            <X aria-hidden="true" />
          </Button>
        </div>
        {description === undefined ? null : (
          <div id={`${id}-uraian`} className="text-ink-muted">
            {description}
          </div>
        )}
        {children}
        {footer === undefined ? null : (
          <div className="flex flex-wrap justify-end gap-3">{footer}</div>
        )}
      </div>
    </dialog>,
    document.body,
  );
}
