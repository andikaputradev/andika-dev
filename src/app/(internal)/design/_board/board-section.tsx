import type { ReactNode } from 'react';

interface BoardSectionProps {
  readonly id: string;
  readonly title: string;
  readonly intro?: string;
  readonly children: ReactNode;
}

export function BoardSection({ id, title, intro, children }: Readonly<BoardSectionProps>) {
  const headingId = `${id}-judul`;
  return (
    <section id={id} aria-labelledby={headingId} className="board-section rail">
      <h2 id={headingId} className="type-h2 pt-3">
        {title}
      </h2>
      {intro === undefined ? null : <p className="type-body mt-3 text-ink-muted">{intro}</p>}
      <div className="mt-8 grid gap-10">{children}</div>
    </section>
  );
}
