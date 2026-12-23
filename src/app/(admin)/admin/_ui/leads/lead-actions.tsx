'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/admin/confirm';
import { ErrorSummary } from '@/components/admin/error-summary';
import { TextAreaField } from '@/components/admin/fields';
import { useNotices } from '@/components/admin/notices';
import { useSubmit } from '@/components/admin/use-submit';
import { Button } from '@/components/ui/button';
import { CONFIRM_WORD } from '@/features/content/record';
import { leadStatusLabels, leadTransitions, type LeadStatus } from '@/features/leads/model';
import { callAction } from '@/lib/call-action';
import { addLeadNote, moveLeadStatus, removeLead } from '../../_actions/leads';

export function LeadStatusActions({ id, status }: Readonly<{ id: string; status: LeadStatus }>) {
  const router = useRouter();
  const { notify, fail } = useNotices();
  const [pending, setPending] = useState(false);

  async function move(to: LeadStatus) {
    setPending(true);
    const result = await callAction(() => moveLeadStatus({ id, from: status, to }));
    setPending(false);
    if (result.ok) notify(`Status menjadi ${leadStatusLabels[to]}.`);
    else fail(result.error);
    router.refresh();
  }

  return (
    <div role="group" aria-label="Ubah status" className="flex flex-wrap gap-2">
      {leadTransitions[status].map((to) => (
        <Button
          key={to}
          type="button"
          size="sm"
          variant="outline"
          disabled={pending}
          onClick={() => {
            void move(to);
          }}
        >
          Tandai {leadStatusLabels[to]}
        </Button>
      ))}
    </div>
  );
}

export function LeadNoteForm({ id }: Readonly<{ id: string }>) {
  const router = useRouter();
  const { notify } = useNotices();
  const { errors, attempt, pending, submit } = useSubmit();
  const [note, setNote] = useState('');
  return (
    <form
      noValidate
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(
          () => addLeadNote({ id, note }),
          () => {
            setNote('');
            notify('Catatan disimpan.');
            router.refresh();
          },
        );
      }}
    >
      <ErrorSummary errors={errors} focusKey={attempt} labels={() => 'Catatan'} />
      <TextAreaField
        name="note"
        label="Catatan baru"
        value={note}
        errors={errors['note']}
        max={2000}
        rows={3}
        onChange={setNote}
      />
      <Button type="submit" disabled={pending} className="justify-self-start">
        {pending ? 'Menyimpan' : 'Tambah catatan'}
      </Button>
    </form>
  );
}

export function RemoveLead({ id }: Readonly<{ id: string }>) {
  const router = useRouter();
  const { notify, fail } = useNotices();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function remove() {
    setPending(true);
    const result = await callAction(() => removeLead({ id, confirm: CONFIRM_WORD }));
    setPending(false);
    setOpen(false);
    if (result.ok) {
      notify('Data lead dihapus permanen.');
      router.replace('/admin/leads');
    } else {
      fail(result.error);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        className="justify-self-start text-danger"
        onClick={() => {
          setOpen(true);
        }}
      >
        Hapus permanen
      </Button>
      <ConfirmDialog
        open={open}
        title="Hapus data orang ini?"
        description="Nama, nomor, pesan, dan seluruh catatan hilang permanen. Log audit hanya mencatat bahwa penghapusan terjadi, tanpa data pribadinya."
        confirmLabel="Hapus permanen"
        word={CONFIRM_WORD}
        destructive
        pending={pending}
        onClose={() => {
          setOpen(false);
        }}
        onConfirm={() => {
          void remove();
        }}
      />
    </>
  );
}
