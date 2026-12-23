import type { Route } from 'next';
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import { createHeadingIds, inlineText, visitBlocks } from '../rich-text/derive';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { isInternalPath, isSafeHref } from '../rich-text/links';
import type {
  BlockNode,
  CalloutVariant,
  HeadingNode,
  ImageNode,
  InlineNode,
  Mark,
  RichTextDoc,
  TextNode,
} from '../rich-text/types';

export interface RichTextContext {
  whatsappHref: (preset: string) => string | null;
  image?: (attrs: ImageNode['attrs']) => ReactNode;
}

const calloutLabels: Record<CalloutVariant, string> = {
  info: 'Info',
  tips: 'Tips',
  peringatan: 'Peringatan',
};

const calloutTone: Record<CalloutVariant, string> = {
  info: 'border-link',
  tips: 'border-success',
  peringatan: 'border-danger',
};

const headingClass = { 2: 'type-h2 mt-4', 3: 'type-h3 mt-2', 4: 'text-lg font-semibold' } as const;

const linkClass = 'text-link underline';

function SafeLink({ href, children }: { href: string; children: ReactNode }) {
  if (!isSafeHref(href)) return <>{children}</>;
  if (isInternalPath(href)) {
    return (
      <Link href={href as Route} className={linkClass}>
        {children}
      </Link>
    );
  }
  return href.startsWith('https://') ? (
    <a href={href} rel="noopener noreferrer" className={linkClass}>
      {children}
    </a>
  ) : (
    <a href={href} className={linkClass}>
      {children}
    </a>
  );
}

function applyMark(mark: Mark, children: ReactNode): ReactNode {
  switch (mark.type) {
    case 'bold':
      return <strong>{children}</strong>;
    case 'italic':
      return <em>{children}</em>;
    case 'strike':
      return <s>{children}</s>;
    case 'code':
      return <code className="bg-slot px-1">{children}</code>;
    case 'link':
      return <SafeLink href={mark.attrs.href}>{children}</SafeLink>;
  }
}

function renderText(node: TextNode): ReactNode {
  return (node.marks ?? []).reduceRight<ReactNode>(
    (children, mark) => applyMark(mark, children),
    node.text,
  );
}

function Inline({ nodes }: { nodes: InlineNode[] | undefined }) {
  return (nodes ?? []).map((node, index) => (
    <Fragment key={index}>{node.type === 'hardBreak' ? <br /> : renderText(node)}</Fragment>
  ));
}

type HeadingIds = ReadonlyMap<HeadingNode, string>;

interface BlocksProps {
  nodes: readonly BlockNode[];
  context: RichTextContext;
  ids: HeadingIds;
}

function Blocks({ nodes, context, ids }: BlocksProps) {
  return nodes.map((node, index) => <Block key={index} node={node} context={context} ids={ids} />);
}

function Block({ node, context, ids }: { node: BlockNode } & Omit<BlocksProps, 'nodes'>) {
  switch (node.type) {
    case 'paragraph':
      return node.content === undefined ? null : (
        <p>
          <Inline nodes={node.content} />
        </p>
      );
    case 'heading': {
      const Tag = `h${node.attrs.level}` as const;
      return (
        <Tag id={ids.get(node)} className={headingClass[node.attrs.level]}>
          <Inline nodes={node.content} />
        </Tag>
      );
    }
    case 'bulletList':
    case 'orderedList': {
      const items = node.content.map((item, index) => (
        <li key={index}>
          <Blocks nodes={item.content} context={context} ids={ids} />
        </li>
      ));
      return node.type === 'bulletList' ? (
        <ul className="list-disc space-y-1 pl-6">{items}</ul>
      ) : (
        <ol className="list-decimal space-y-1 pl-6" start={node.attrs.start}>
          {items}
        </ol>
      );
    }
    case 'blockquote':
      return (
        <blockquote className="border-l-4 border-line pl-4">
          <Blocks nodes={node.content} context={context} ids={ids} />
        </blockquote>
      );
    case 'codeBlock':
      return (
        <pre
          tabIndex={0}
          role="region"
          aria-label={`Kode ${node.attrs.language}`}
          className="overflow-x-auto bg-slot p-4 text-sm"
        >
          <code data-language={node.attrs.language}>
            {(node.content ?? []).map((part) => part.text).join('')}
          </code>
        </pre>
      );
    case 'horizontalRule':
      return <hr />;
    case 'image': {
      const image = context.image?.(node.attrs) ?? null;
      if (image === null) return null;
      return (
        <figure>
          {image}
          {node.attrs.caption === null ? null : (
            <figcaption className="mt-2 text-sm text-ink-muted">{node.attrs.caption}</figcaption>
          )}
        </figure>
      );
    }
    case 'callout':
      return (
        <aside
          aria-label={calloutLabels[node.attrs.variant]}
          className={`space-y-2 border-l-4 bg-surface p-4 ${calloutTone[node.attrs.variant]}`}
        >
          <p className="type-label">{calloutLabels[node.attrs.variant]}</p>
          <Blocks nodes={node.content} context={context} ids={ids} />
        </aside>
      );
    case 'ctaButton': {
      const href =
        node.attrs.target === 'internal'
          ? node.attrs.href
          : context.whatsappHref(node.attrs.preset);
      if (href === null || !isSafeHref(href)) return null;
      return (
        <p>
          {isInternalPath(href) ? (
            <Link href={href as Route} className="cta cta-primary cut-plate outlined cut-sm">
              {node.attrs.label}
            </Link>
          ) : (
            <WhatsAppLink href={href}>{node.attrs.label}</WhatsAppLink>
          )}
        </p>
      );
    }
  }
}

export function RichText({
  doc,
  context,
  idPrefix = '',
}: {
  doc: RichTextDoc;
  context: RichTextContext;
  idPrefix?: string;
}) {
  const ids = new Map<HeadingNode, string>();
  const nextId = createHeadingIds();
  visitBlocks(doc.content, (node) => {
    if (node.type === 'heading')
      ids.set(node, `${idPrefix}${nextId(inlineText(node.content).trim())}`);
  });
  return <Blocks nodes={doc.content} context={context} ids={ids} />;
}
