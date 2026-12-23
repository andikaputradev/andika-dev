import { mergeAttributes, Node, type Extensions } from '@tiptap/core';
import { Placeholder } from '@tiptap/extensions/placeholder';
import { ReactNodeViewRenderer } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { isSafeHref } from '@/features/content/rich-text/links';
import type { RichTextProfile } from '@/features/content/rich-text/schema';
import {
  calloutVariants,
  type CalloutNode,
  type CtaButtonNode,
  type ImageNode,
} from '@/features/content/rich-text/types';
import { CalloutView, CtaButtonView, MediaImageView } from './node-views';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    contentBlocks: {
      insertMediaImage: (attrs: ImageNode['attrs']) => ReturnType;
      insertCtaButton: (attrs: CtaButtonNode['attrs']) => ReturnType;
      toggleCallout: (variant: CalloutNode['attrs']['variant']) => ReturnType;
    };
  }
}

function dataAttribute(name: string, key: string, fallback: string | null = null) {
  return {
    default: fallback,
    parseHTML: (element: HTMLElement) => element.getAttribute(name) ?? fallback,
    renderHTML: (attributes: Record<string, unknown>) =>
      attributes[key] === null ? {} : { [name]: attributes[key] },
  };
}

const MediaImage = Node.create({
  name: 'image',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      mediaId: dataAttribute('data-media-id', 'mediaId'),
      alt: dataAttribute('data-alt', 'alt', ''),
      caption: dataAttribute('data-caption', 'caption'),
    };
  },
  parseHTML: () => [{ tag: 'figure[data-media-id]' }],
  renderHTML: ({ HTMLAttributes }) => ['figure', HTMLAttributes],
  addNodeView: () => ReactNodeViewRenderer(MediaImageView),
  addCommands() {
    return {
      insertMediaImage:
        (attrs) =>
        ({ commands }) =>
          commands.insertContent({ type: 'image', attrs }),
    };
  },
});

const Callout = Node.create({
  name: 'callout',
  group: 'block',
  content: 'block+',
  defining: true,
  addAttributes() {
    return {
      variant: {
        default: 'info',
        parseHTML: (element: HTMLElement) => {
          const value = element.getAttribute('data-callout');
          return calloutVariants.find((variant) => variant === value) ?? 'info';
        },
        renderHTML: (attributes: Record<string, unknown>) => ({
          'data-callout': attributes['variant'],
        }),
      },
    };
  },
  parseHTML: () => [{ tag: 'aside[data-callout]' }],
  renderHTML: ({ HTMLAttributes }) => ['aside', mergeAttributes(HTMLAttributes), 0],
  addNodeView: () => ReactNodeViewRenderer(CalloutView),
  addCommands() {
    return {
      toggleCallout:
        (variant) =>
        ({ commands }) =>
          commands.toggleWrap('callout', { variant }),
    };
  },
});

const CtaButton = Node.create({
  name: 'ctaButton',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      label: dataAttribute('data-label', 'label', ''),
      target: dataAttribute('data-target', 'target', 'internal'),
      href: dataAttribute('data-href', 'href'),
      preset: dataAttribute('data-preset', 'preset'),
    };
  },
  parseHTML: () => [{ tag: 'div[data-cta]' }],
  renderHTML: ({ HTMLAttributes }) => ['div', mergeAttributes({ 'data-cta': '' }, HTMLAttributes)],
  addNodeView: () => ReactNodeViewRenderer(CtaButtonView),
  addCommands() {
    return {
      insertCtaButton:
        (attrs) =>
        ({ commands }) =>
          commands.insertContent({ type: 'ctaButton', attrs }),
    };
  },
});

const link = {
  autolink: false,
  linkOnPaste: true,
  openOnClick: false,
  defaultProtocol: 'https',
  isAllowedUri: (url: string) => isSafeHref(url),
  HTMLAttributes: { rel: null, target: null, class: null },
} as const;

export function editorExtensions(profile: RichTextProfile, placeholder: string): Extensions {
  const hint = Placeholder.configure({ placeholder });
  if (profile === 'limited') {
    return [
      StarterKit.configure({
        blockquote: false,
        bold: false,
        code: false,
        codeBlock: false,
        heading: false,
        horizontalRule: false,
        italic: false,
        strike: false,
        underline: false,
        link,
      }),
      hint,
    ];
  }
  return [
    StarterKit.configure({
      heading: { levels: [2, 3, 4] },
      codeBlock: { defaultLanguage: 'text' },
      underline: false,
      link,
    }),
    MediaImage,
    Callout,
    CtaButton,
    hint,
  ];
}
