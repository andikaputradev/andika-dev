'use client';

import { EditorContent, useEditor } from '@tiptap/react';
import { useEffect, useRef, useState } from 'react';
import { sameValue } from '@/features/content/diff';
import { deriveContent } from '@/features/content/rich-text/derive';
import type { RichTextProfile } from '@/features/content/rich-text/schema';
import type { RichTextDoc } from '@/features/content/rich-text/types';
import { normalizeDashes } from '@/lib/typography';
import type { MediaEntity } from '@/lib/media/public-id';
import { MediaPicker } from '../media/media-picker';
import { cleanPastedHtml, fromEditor, toEditor } from './convert';
import { editorExtensions } from './extensions';
import { CtaDialog, LinkDialog } from './insert-dialogs';
import { useEditorSettings } from './presets';
import { EditorToolbar, type InsertKind } from './toolbar';

export interface EditorProps {
  id: string;
  label: string;
  describedBy: string | undefined;
  invalid: boolean;
  profile: RichTextProfile;
  placeholder: string;
  entity: MediaEntity;
  value: RichTextDoc;
  onChange: (doc: RichTextDoc) => void;
}

export default function RichTextEditor({
  id,
  label,
  describedBy,
  invalid,
  profile,
  placeholder,
  entity,
  value,
  onChange,
}: EditorProps) {
  const [inserting, setInserting] = useState<InsertKind | null>(null);
  const { readOnly } = useEditorSettings();
  const emitted = useRef(value);
  const editor = useEditor({
    extensions: editorExtensions(profile, placeholder),
    content: toEditor(value),
    injectCSS: false,
    immediatelyRender: false,
    editable: !readOnly,
    editorProps: {
      attributes: {
        id,
        role: 'textbox',
        class: 'editor-isi',
        'aria-multiline': 'true',
        'aria-label': label,
        'data-ringkas': String(profile === 'limited'),
        ...(describedBy === undefined ? {} : { 'aria-describedby': describedBy }),
        ...(invalid ? { 'aria-invalid': 'true' } : {}),
      },
      transformPastedHTML: cleanPastedHtml,
      transformPastedText: normalizeDashes,
    },
    onUpdate: ({ editor: current }) => {
      const doc = fromEditor(current.getJSON());
      emitted.current = doc;
      onChange(doc);
    },
  });

  useEffect(() => {
    if (editor === null || sameValue(value, emitted.current)) return;
    emitted.current = value;
    editor.commands.setContent(toEditor(value), { emitUpdate: false });
  }, [editor, value]);

  useEffect(() => {
    editor?.setEditable(!readOnly, false);
  }, [editor, readOnly]);

  if (editor === null) return <p role="status">Memuat editor</p>;

  const { wordCount, readingMinutes, plainText } = deriveContent(value);
  const close = () => {
    setInserting(null);
  };

  return (
    <div className="rounded-md border-2 border-line bg-surface">
      {readOnly ? null : (
        <EditorToolbar
          editor={editor}
          profile={profile}
          label={label}
          controls={id}
          onInsert={setInserting}
        />
      )}
      <EditorContent editor={editor} />
      <p className="border-t-2 border-line-soft px-3 py-2 text-sm text-ink-muted">
        {wordCount} kata, {Array.from(plainText).length} karakter
        {profile === 'full' ? `, waktu baca ${readingMinutes} menit` : ''}
      </p>
      {inserting === 'link' ? (
        <LinkDialog
          initialHref={(editor.getAttributes('link')['href'] as string | undefined) ?? ''}
          needsText={editor.state.selection.empty && !editor.isActive('link')}
          onClose={close}
          onRemove={
            editor.isActive('link')
              ? () => {
                  close();
                  editor.chain().focus().extendMarkRange('link').unsetLink().run();
                }
              : undefined
          }
          onSave={(href, text) => {
            close();
            if (text !== '') {
              editor
                .chain()
                .focus()
                .insertContent({ type: 'text', text, marks: [{ type: 'link', attrs: { href } }] })
                .run();
              return;
            }
            editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
          }}
        />
      ) : null}
      {inserting === 'cta' ? (
        <CtaDialog
          onClose={close}
          onSave={(attrs) => {
            close();
            editor.chain().focus().insertCtaButton(attrs).run();
          }}
        />
      ) : null}
      {inserting === 'image' ? (
        <MediaPicker
          title="Sisipkan gambar"
          entity={entity}
          onClose={close}
          onPick={(media) => {
            close();
            editor
              .chain()
              .focus()
              .insertMediaImage({
                mediaId: media.id,
                alt: media.altText ?? '',
                caption: media.caption,
              })
              .run();
          }}
        />
      ) : null}
    </div>
  );
}
