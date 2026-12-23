import type { ReactNode } from 'react';

export function ClosingBand({
  title,
  detail,
  children,
}: Readonly<{ title: string; detail: string; children: ReactNode }>) {
  return (
    <section data-theme="dark" className="border-t-2 border-line bg-page text-ink">
      <div className="shell band grid items-end gap-8 lg:grid-cols-[1fr_auto]">
        <div className="grid gap-3">
          <h2 className="type-h2 title-measure">{title}</h2>
          <p className="type-body text-ink-muted">{detail}</p>
        </div>
        <div className="flex flex-wrap gap-4">{children}</div>
      </div>
    </section>
  );
}
