'use client';

import { useState } from 'react';
import { Dialog } from '@/components/admin/dialog';
import { SelectField, TextField } from '@/components/admin/fields';
import { Button } from '@/components/ui/button';
import { isInternalPath, isSafeHref } from '@/features/content/rich-text/links';
import type { CtaButtonNode } from '@/features/content/rich-text/types';
import { InternalLinkSearch } from './internal-link-search';
import { useEditorSettings } from './presets';

export function LinkDialog({
  initialHref,
  needsText,
  onSave,
  onRemove,
  onClose,
}: Readonly<{
  initialHref: string;
  needsText: boolean;
  onSave: (href: string, text: string) => void;
  onRemove: (() => void) | undefined;
  onClose: () => void;
}>) {
  const [href, setHref] = useState(initialHref);
  const [text, setText] = useState('');
  const [errors, setErrors] = useState<{ href?: string[]; text?: string[] }>({});

  function save() {
    const target = href.trim();
    const next = {
      ...(isSafeHref(target)
        ? {}
        : { href: ['pakai path internal, https, mailto, tel, atau jangkar #'] }),
      ...(needsText && text.trim() === '' ? { text: ['isi teks tautan'] } : {}),
    };
    setErrors(next);
    if (Object.keys(next).length === 0) onSave(target, text.trim());
  }

  return (
    <Dialog
      open
      title={initialHref === '' ? 'Tambah tautan' : 'Ubah tautan'}
      onClose={onClose}
      footer={
        <>
          {onRemove === undefined ? null : (
            <Button type="button" variant="ghost" className="text-danger" onClick={onRemove}>
              Lepas tautan
            </Button>
          )}
          <Button type="button" onClick={save}>
            Terapkan tautan
          </Button>
        </>
      }
    >
      {needsText ? (
        <TextField
          name="tautan-teks"
          label="Teks tautan"
          value={text}
          errors={errors.text}
          onChange={setText}
        />
      ) : null}
      <TextField
        name="tautan-alamat"
        label="Alamat tautan"
        hint="Contoh: /jasa/pembuatan-website atau https://contoh.id"
        value={href}
        errors={errors.href}
        onChange={setHref}
      />
      <InternalLinkSearch
        onPick={(target) => {
          setHref(target.path);
          if (needsText && text === '') setText(target.title);
        }}
      />
    </Dialog>
  );
}

export function CtaDialog({
  onSave,
  onClose,
}: Readonly<{ onSave: (attrs: CtaButtonNode['attrs']) => void; onClose: () => void }>) {
  const { presets } = useEditorSettings();
  const [label, setLabel] = useState('');
  const [target, setTarget] = useState<'internal' | 'whatsapp'>('internal');
  const [href, setHref] = useState('');
  const [preset, setPreset] = useState(presets[0]?.key ?? '');
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  function save() {
    const text = label.trim();
    const next: Record<string, string[]> = {};
    if (Array.from(text).length < 2) next['label'] = ['minimal 2 karakter'];
    if (target === 'internal' && !isInternalPath(href.trim())) {
      next['href'] = ['pakai path internal yang diawali garis miring'];
    }
    if (target === 'whatsapp' && preset === '') next['preset'] = ['pilih templat'];
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onSave(
      target === 'internal'
        ? { label: text, target, href: href.trim(), preset: null }
        : { label: text, target, href: null, preset },
    );
  }

  return (
    <Dialog
      open
      title="Tambah tombol ajakan"
      onClose={onClose}
      footer={
        <Button type="button" onClick={save}>
          Sisipkan tombol
        </Button>
      }
    >
      <TextField
        name="tombol-label"
        label="Tulisan tombol"
        value={label}
        max={60}
        errors={errors['label']}
        onChange={setLabel}
      />
      <SelectField
        name="tombol-tujuan"
        label="Tujuan"
        value={target}
        errors={undefined}
        options={[
          { value: 'internal', label: 'Halaman di situs ini' },
          { value: 'whatsapp', label: 'WhatsApp dengan templat pesan' },
        ]}
        onChange={setTarget}
      />
      {target === 'internal' ? (
        <>
          <TextField
            name="tombol-alamat"
            label="Alamat halaman"
            value={href}
            errors={errors['href']}
            onChange={setHref}
          />
          <InternalLinkSearch
            onPick={(found) => {
              setHref(found.path);
            }}
          />
        </>
      ) : (
        <SelectField
          name="tombol-templat"
          label="Templat pesan"
          hint="Templat diatur di Pengaturan."
          value={preset}
          errors={errors['preset']}
          options={presets.map(({ key, label: name }) => ({ value: key, label: name }))}
          onChange={setPreset}
        />
      )}
    </Dialog>
  );
}
