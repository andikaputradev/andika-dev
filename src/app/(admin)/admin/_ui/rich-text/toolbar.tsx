'use client';

import { useEditorState, type Editor } from '@tiptap/react';
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Heading4,
  Image as ImageIcon,
  Info,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  MousePointerClick,
  Quote,
  Redo2,
  SquareCode,
  Strikethrough,
  Undo2,
  type LucideIcon,
} from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import type { RichTextProfile } from '@/features/content/rich-text/schema';
import { codeLanguages, type CodeLanguage } from '@/features/content/rich-text/types';
import { cn } from '@/lib/utils';

export type InsertKind = 'link' | 'image' | 'cta';

interface Tool {
  name: string;
  label: string;
  icon: LucideIcon;
  pressed?: boolean;
  disabled?: boolean;
  run: () => void;
}

function readState(editor: Editor) {
  const heading = (level: number) => editor.isActive('heading', { level });
  return {
    undo: editor.can().undo(),
    redo: editor.can().redo(),
    h2: heading(2),
    h3: heading(3),
    h4: heading(4),
    bold: editor.isActive('bold'),
    italic: editor.isActive('italic'),
    strike: editor.isActive('strike'),
    code: editor.isActive('code'),
    link: editor.isActive('link'),
    bulletList: editor.isActive('bulletList'),
    orderedList: editor.isActive('orderedList'),
    blockquote: editor.isActive('blockquote'),
    callout: editor.isActive('callout'),
    codeBlock: editor.isActive('codeBlock'),
    language: (editor.getAttributes('codeBlock')['language'] as CodeLanguage | null) ?? 'text',
  };
}

export function EditorToolbar({
  editor,
  profile,
  label,
  controls,
  onInsert,
}: Readonly<{
  editor: Editor;
  profile: RichTextProfile;
  label: string;
  controls: string;
  onInsert: (kind: InsertKind) => void;
}>) {
  const state = useEditorState({ editor, selector: ({ editor: current }) => readState(current) });
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const chain = () => editor.chain().focus();

  const history: Tool[] = [
    {
      name: 'undo',
      label: 'Urungkan',
      icon: Undo2,
      disabled: !state.undo,
      run: () => chain().undo().run(),
    },
    {
      name: 'redo',
      label: 'Ulangi',
      icon: Redo2,
      disabled: !state.redo,
      run: () => chain().redo().run(),
    },
  ];
  const lists: Tool[] = [
    {
      name: 'link',
      label: 'Tautan',
      icon: LinkIcon,
      pressed: state.link,
      run: () => {
        onInsert('link');
      },
    },
    {
      name: 'bulletList',
      label: 'Daftar poin',
      icon: List,
      pressed: state.bulletList,
      run: () => chain().toggleBulletList().run(),
    },
    {
      name: 'orderedList',
      label: 'Daftar angka',
      icon: ListOrdered,
      pressed: state.orderedList,
      run: () => chain().toggleOrderedList().run(),
    },
  ];
  const full: Tool[] =
    profile === 'limited'
      ? []
      : [
          {
            name: 'h2',
            label: 'Judul bagian (H2)',
            icon: Heading2,
            pressed: state.h2,
            run: () => chain().toggleHeading({ level: 2 }).run(),
          },
          {
            name: 'h3',
            label: 'Subjudul (H3)',
            icon: Heading3,
            pressed: state.h3,
            run: () => chain().toggleHeading({ level: 3 }).run(),
          },
          {
            name: 'h4',
            label: 'Subjudul kecil (H4)',
            icon: Heading4,
            pressed: state.h4,
            run: () => chain().toggleHeading({ level: 4 }).run(),
          },
          {
            name: 'bold',
            label: 'Tebal',
            icon: Bold,
            pressed: state.bold,
            run: () => chain().toggleBold().run(),
          },
          {
            name: 'italic',
            label: 'Miring',
            icon: Italic,
            pressed: state.italic,
            run: () => chain().toggleItalic().run(),
          },
          {
            name: 'strike',
            label: 'Coret',
            icon: Strikethrough,
            pressed: state.strike,
            run: () => chain().toggleStrike().run(),
          },
          {
            name: 'code',
            label: 'Kode dalam teks',
            icon: Code,
            pressed: state.code,
            run: () => chain().toggleCode().run(),
          },
        ];
  const blocks: Tool[] =
    profile === 'limited'
      ? []
      : [
          {
            name: 'blockquote',
            label: 'Kutipan',
            icon: Quote,
            pressed: state.blockquote,
            run: () => chain().toggleBlockquote().run(),
          },
          {
            name: 'codeBlock',
            label: 'Blok kode',
            icon: SquareCode,
            pressed: state.codeBlock,
            run: () => chain().toggleCodeBlock({ language: 'text' }).run(),
          },
          {
            name: 'horizontalRule',
            label: 'Garis pemisah',
            icon: Minus,
            run: () => chain().setHorizontalRule().run(),
          },
          {
            name: 'image',
            label: 'Gambar',
            icon: ImageIcon,
            run: () => {
              onInsert('image');
            },
          },
          {
            name: 'callout',
            label: 'Kotak info',
            icon: Info,
            pressed: state.callout,
            run: () => chain().toggleCallout('info').run(),
          },
          {
            name: 'cta',
            label: 'Tombol ajakan',
            icon: MousePointerClick,
            run: () => {
              onInsert('cta');
            },
          },
        ];
  const tools = [...history, ...full, ...lists, ...blocks];

  function onKeyDown(event: KeyboardEvent) {
    const steps: Partial<Record<string, number>> = {
      ArrowRight: (active + 1) % tools.length,
      ArrowLeft: (active - 1 + tools.length) % tools.length,
      Home: 0,
      End: tools.length - 1,
    };
    const next = steps[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    refs.current[next]?.focus();
  }

  return (
    <div className="flex flex-wrap items-center gap-2 border-b-2 border-line-soft bg-surface p-2">
      <div
        role="toolbar"
        aria-label={`Bilah alat ${label}`}
        aria-controls={controls}
        className="flex flex-wrap gap-1"
        onKeyDown={onKeyDown}
      >
        {tools.map((tool, index) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.name}
              ref={(element) => {
                refs.current[index] = element;
              }}
              type="button"
              title={tool.label}
              aria-label={tool.label}
              aria-pressed={tool.pressed}
              aria-disabled={tool.disabled === true ? true : undefined}
              tabIndex={index === active ? 0 : -1}
              onFocus={() => {
                setActive(index);
              }}
              onMouseDown={(event) => {
                event.preventDefault();
              }}
              onClick={() => {
                if (tool.disabled !== true) tool.run();
              }}
              className={cn(
                'inline-flex size-10 items-center justify-center rounded-md aria-disabled:opacity-50',
                tool.pressed === true ? 'bg-ink text-page' : 'hover:bg-slot',
              )}
            >
              <Icon aria-hidden="true" className="size-4" />
            </button>
          );
        })}
      </div>
      {state.codeBlock ? (
        <label className="flex items-center gap-2 text-sm">
          Bahasa kode
          <select
            value={state.language}
            onChange={(event) => {
              editor.chain().updateAttributes('codeBlock', { language: event.target.value }).run();
            }}
            className="h-10 rounded-md border-2 border-line bg-surface px-2"
          >
            {codeLanguages.map((language) => (
              <option key={language} value={language}>
                {language}
              </option>
            ))}
          </select>
        </label>
      ) : null}
    </div>
  );
}
