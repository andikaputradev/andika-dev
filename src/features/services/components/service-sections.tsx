import { RichText, type RichTextContext } from '@/features/content/render/rich-text';
import { splitSections } from '@/features/content/rich-text/sections';
import type { RichTextDoc } from '@/features/content/rich-text/types';

export function ServiceSections({
  doc,
  context,
}: Readonly<{ doc: RichTextDoc; context: RichTextContext }>) {
  const { intro, sections } = splitSections(doc);
  return (
    <div className="grid gap-10">
      {intro.content.length === 0 ? null : (
        <div className="prose-flow text-lg">
          <RichText doc={intro} context={context} idPrefix="pengantar-" />
        </div>
      )}
      {sections.map(({ id, title, body }) => (
        <section
          key={id}
          aria-labelledby={id}
          className="grid gap-4 border-t-2 border-line pt-5 md:grid-cols-3 md:gap-8"
        >
          <h2 id={id} className="type-h3">
            {title}
          </h2>
          <div className="prose-flow md:col-span-2">
            <RichText doc={body} context={context} idPrefix={`${id}-`} />
          </div>
        </section>
      ))}
    </div>
  );
}
