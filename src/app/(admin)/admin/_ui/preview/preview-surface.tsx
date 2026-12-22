'use client';

import { useState, type ReactNode } from 'react';

export function PreviewSurface({ children }: Readonly<{ children: ReactNode }>) {
  const [blocked, setBlocked] = useState('');
  return (
    <div
      onClickCapture={(event) => {
        const link = event.target instanceof Element ? event.target.closest('a') : null;
        const href = link?.getAttribute('href') ?? null;
        if (href === null || href.startsWith('#')) return;
        event.preventDefault();
        event.stopPropagation();
        setBlocked(href);
      }}
    >
      <p
        role="status"
        className="sticky top-0 z-(--z-raised) bg-surface px-4 text-sm break-all text-ink-muted"
      >
        {blocked === '' ? '' : `Tautan tidak dibuka di pratinjau: ${blocked}`}
      </p>
      {children}
    </div>
  );
}
