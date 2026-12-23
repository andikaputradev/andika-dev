import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';

interface FaqEntry {
  slug: string;
  question: string;
  answer: ReactNode;
}

export function FaqList({ items }: Readonly<{ items: readonly FaqEntry[] }>) {
  return (
    <div>
      {items.map(({ slug, question, answer }) => (
        <details key={slug} id={`tanya-${slug}`} className="faq-item">
          <summary>
            {question}
            <Plus aria-hidden="true" className="faq-mark icon-sharp size-5" />
          </summary>
          <div className="prose-flow pb-5">{answer}</div>
        </details>
      ))}
    </div>
  );
}
