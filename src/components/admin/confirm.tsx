'use client';

import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from './dialog';
import { TextField } from './fields';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  destructive?: boolean;
  pending?: boolean;
  word?: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({ open, ...props }: ConfirmDialogProps) {
  return open ? <ConfirmBody {...props} /> : null;
}

function ConfirmBody({
  title,
  description,
  confirmLabel,
  destructive = false,
  pending = false,
  word,
  onConfirm,
  onClose,
}: Omit<ConfirmDialogProps, 'open'>) {
  const [typed, setTyped] = useState('');
  const locked = word !== undefined && typed.trim() !== word;
  return (
    <Dialog
      open
      onClose={onClose}
      title={title}
      description={description}
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="button"
            variant={destructive ? 'destructive' : 'default'}
            disabled={locked || pending}
            aria-busy={pending}
            onClick={onConfirm}
          >
            {pending ? 'Memproses' : confirmLabel}
          </Button>
        </>
      }
    >
      {word === undefined ? null : (
        <TextField
          name="kata-konfirmasi"
          label={`Ketik ${word} untuk melanjutkan`}
          value={typed}
          errors={undefined}
          onChange={setTyped}
        />
      )}
    </Dialog>
  );
}
