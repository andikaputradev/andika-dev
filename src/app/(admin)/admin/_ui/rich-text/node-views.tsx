'use client';

import { NodeViewContent, NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react';
import { SelectField, TextField } from '@/components/admin/fields';
import { Button } from '@/components/ui/button';
import {
  calloutVariants,
  type CalloutNode,
  type CtaButtonNode,
  type ImageNode,
} from '@/features/content/rich-text/types';
import { ALT_MAX, ALT_RECOMMENDED } from '@/lib/media/limits';
import { useMediaLibrary } from '../media/media-context';
import { MediaThumb } from '../media/media-thumb';
import { useEditorSettings } from './presets';

export const calloutNames: Record<CalloutNode['attrs']['variant'], string> = {
  info: 'Info',
  tips: 'Tips',
  peringatan: 'Peringatan',
};

function RemoveButton({ label, onClick }: Readonly<{ label: string; onClick: () => void }>) {
  return (
    <Button type="button" size="sm" variant="ghost" className="text-danger" onClick={onClick}>
      {label}
    </Button>
  );
}

export function MediaImageView({ node, updateAttributes, deleteNode, getPos }: ReactNodeViewProps) {
  const { media } = useMediaLibrary();
  const attrs = node.attrs as ImageNode['attrs'];
  const item = media.get(attrs.mediaId);
  const key = `gambar-${getPos() ?? 0}`;
  return (
    <NodeViewWrapper className="grid gap-3 rounded-lg border-2 border-line-soft p-3 md:grid-cols-[auto_minmax(0,1fr)]">
      {item === undefined ? (
        <p className="text-danger">Gambar tidak ditemukan di pustaka.</p>
      ) : (
        <MediaThumb media={item} className="w-40" />
      )}
      <div className="grid gap-3">
        <TextField
          name={`${key}-alt`}
          label="Teks alternatif gambar"
          hint={`Kosongkan hanya bila gambar sekadar hiasan. Sebaiknya di bawah ${ALT_RECOMMENDED} karakter.`}
          value={attrs.alt}
          max={ALT_MAX}
          errors={undefined}
          onChange={(alt) => {
            updateAttributes({ alt });
          }}
        />
        <TextField
          name={`${key}-keterangan`}
          label="Keterangan gambar"
          value={attrs.caption ?? ''}
          max={300}
          errors={undefined}
          onChange={(caption) => {
            updateAttributes({ caption: caption === '' ? null : caption });
          }}
        />
        <div>
          <RemoveButton label="Keluarkan gambar" onClick={deleteNode} />
        </div>
      </div>
    </NodeViewWrapper>
  );
}

export function CalloutView({ node, updateAttributes, getPos }: ReactNodeViewProps) {
  const { variant } = node.attrs as CalloutNode['attrs'];
  return (
    <NodeViewWrapper className="border-s-4 border-link bg-slot p-3">
      <div contentEditable={false} className="mb-2 max-w-60">
        <SelectField
          name={`kotak-${getPos() ?? 0}`}
          label="Jenis kotak info"
          value={variant}
          errors={undefined}
          options={calloutVariants.map((value) => ({ value, label: calloutNames[value] }))}
          onChange={(next) => {
            updateAttributes({ variant: next });
          }}
        />
      </div>
      <NodeViewContent className="grid gap-2" />
    </NodeViewWrapper>
  );
}

export function CtaButtonView({ node, updateAttributes, deleteNode, getPos }: ReactNodeViewProps) {
  const { presets } = useEditorSettings();
  const attrs = node.attrs as CtaButtonNode['attrs'];
  const key = `tombol-${getPos() ?? 0}`;
  return (
    <NodeViewWrapper className="grid gap-3 rounded-lg border-2 border-line-soft p-3">
      <p className="type-label">Tombol ajakan</p>
      <TextField
        name={`${key}-label`}
        label="Tulisan tombol"
        value={attrs.label}
        max={60}
        errors={undefined}
        onChange={(label) => {
          updateAttributes({ label });
        }}
      />
      <p className="text-sm break-all text-ink-muted">
        {attrs.target === 'internal'
          ? `Menuju ${attrs.href}`
          : `Membuka WhatsApp dengan templat ${
              presets.find((preset) => preset.key === attrs.preset)?.label ??
              `${attrs.preset} (tidak ditemukan)`
            }`}
      </p>
      <div>
        <RemoveButton label="Keluarkan tombol" onClick={deleteNode} />
      </div>
    </NodeViewWrapper>
  );
}
