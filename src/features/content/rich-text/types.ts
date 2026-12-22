export const codeLanguages = [
  'text',
  'bash',
  'css',
  'dart',
  'go',
  'html',
  'java',
  'javascript',
  'json',
  'kotlin',
  'php',
  'python',
  'rust',
  'solidity',
  'sql',
  'tsx',
  'typescript',
  'yaml',
] as const;
export type CodeLanguage = (typeof codeLanguages)[number];

export const calloutVariants = ['info', 'tips', 'peringatan'] as const;
export type CalloutVariant = (typeof calloutVariants)[number];

export type SimpleMark =
  { type: 'bold' } | { type: 'italic' } | { type: 'strike' } | { type: 'code' };
export interface LinkMark {
  type: 'link';
  attrs: { href: string };
}
export type Mark = SimpleMark | LinkMark;

export interface TextNode {
  type: 'text';
  text: string;
  marks?: Mark[] | undefined;
}
export interface HardBreakNode {
  type: 'hardBreak';
}
export type InlineNode = TextNode | HardBreakNode;

export interface ParagraphNode {
  type: 'paragraph';
  content?: InlineNode[] | undefined;
}
export interface HeadingNode {
  type: 'heading';
  attrs: { level: 2 | 3 | 4 };
  content?: InlineNode[] | undefined;
}
export interface ListItemNode {
  type: 'listItem';
  content: BlockNode[];
}
export interface BulletListNode {
  type: 'bulletList';
  content: ListItemNode[];
}
export interface OrderedListNode {
  type: 'orderedList';
  attrs: { start: number };
  content: ListItemNode[];
}
export interface BlockquoteNode {
  type: 'blockquote';
  content: BlockNode[];
}
export interface CodeBlockNode {
  type: 'codeBlock';
  attrs: { language: CodeLanguage };
  content?: { type: 'text'; text: string }[] | undefined;
}
export interface HorizontalRuleNode {
  type: 'horizontalRule';
}
export interface ImageNode {
  type: 'image';
  attrs: { mediaId: string; alt: string; caption: string | null };
}
export interface CalloutNode {
  type: 'callout';
  attrs: { variant: CalloutVariant };
  content: BlockNode[];
}
export interface CtaButtonNode {
  type: 'ctaButton';
  attrs:
    | { label: string; target: 'internal'; href: string; preset: null }
    | { label: string; target: 'whatsapp'; href: null; preset: string };
}

export type BlockNode =
  | ParagraphNode
  | HeadingNode
  | BulletListNode
  | OrderedListNode
  | BlockquoteNode
  | CodeBlockNode
  | HorizontalRuleNode
  | ImageNode
  | CalloutNode
  | CtaButtonNode;

export interface RichTextDoc {
  type: 'doc';
  content: BlockNode[];
}

export const emptyDoc: RichTextDoc = { type: 'doc', content: [] };
