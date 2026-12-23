import type { JSONContent } from '@tiptap/core';
import { canonicalizeDoc } from '@/features/content/rich-text/canonical';
import type { RichTextDoc } from '@/features/content/rich-text/types';
import { normalizeDashes } from '@/lib/typography';

export function fromEditor(json: JSONContent): RichTextDoc {
  return canonicalizeDoc({ type: 'doc', content: (json.content ?? []) as RichTextDoc['content'] });
}

export function toEditor(doc: RichTextDoc): JSONContent {
  return doc.content.length === 0
    ? { type: 'doc', content: [{ type: 'paragraph' }] }
    : (doc as JSONContent);
}

const headingShift: Readonly<Record<string, string>> = { h1: 'h2', h5: 'h4', h6: 'h4' };

export function cleanPastedHtml(html: string): string {
  const page = new DOMParser().parseFromString(html, 'text/html');
  for (const node of page.querySelectorAll(
    'script, style, iframe, object, embed, svg, img, form',
  )) {
    node.remove();
  }
  for (const heading of page.querySelectorAll('h1, h5, h6')) {
    const replacement = page.createElement(headingShift[heading.localName] ?? 'h4');
    replacement.append(...heading.childNodes);
    heading.replaceWith(replacement);
  }
  for (const element of page.querySelectorAll('[style], [class], [id]')) {
    if (element.hasAttribute('data-media-id') || element.hasAttribute('data-callout')) continue;
    for (const name of ['style', 'class', 'id']) element.removeAttribute(name);
  }
  return normalizeDashes(page.body.innerHTML);
}
