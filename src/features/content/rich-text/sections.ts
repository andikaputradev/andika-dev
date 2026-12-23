import { createHeadingIds, inlineText } from './derive';
import type { BlockNode, RichTextDoc } from './types';

export interface DocSection {
  id: string;
  title: string;
  body: RichTextDoc;
}

export function splitSections(doc: RichTextDoc): { intro: RichTextDoc; sections: DocSection[] } {
  const headingId = createHeadingIds();
  const intro: BlockNode[] = [];
  const sections: { id: string; title: string; blocks: BlockNode[] }[] = [];
  for (const node of doc.content) {
    if (node.type === 'heading' && node.attrs.level === 2) {
      const title = inlineText(node.content).trim();
      sections.push({ id: headingId(title), title, blocks: [] });
    } else {
      (sections.at(-1)?.blocks ?? intro).push(node);
    }
  }
  return {
    intro: { type: 'doc', content: intro },
    sections: sections.map(({ id, title, blocks }) => ({
      id,
      title,
      body: { type: 'doc', content: blocks },
    })),
  };
}
