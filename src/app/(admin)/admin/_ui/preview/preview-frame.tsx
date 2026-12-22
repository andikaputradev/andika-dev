'use client';

import { useState } from 'react';
import type { ContentEntity } from '@/lib/routes';
import { cn } from '@/lib/utils';

const devices = [
  { key: 'seluler', label: 'Seluler', width: 390, height: 780 },
  { key: 'tablet', label: 'Tablet', width: 820, height: 900 },
  { key: 'desktop', label: 'Desktop', width: 1280, height: 900 },
] as const;

const themes = [
  { key: 'terang', label: 'Terang' },
  { key: 'gelap', label: 'Gelap' },
] as const;

function Choices<Key extends string>({
  label,
  options,
  value,
  onChange,
}: Readonly<{
  label: string;
  options: readonly { key: Key; label: string }[];
  value: Key;
  onChange: (key: Key) => void;
}>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.key}
          type="button"
          aria-pressed={option.key === value}
          onClick={() => {
            onChange(option.key);
          }}
          className={cn(
            'min-h-11 rounded-md border-2 px-4 font-semibold',
            option.key === value ? 'border-ink bg-ink text-page' : 'border-line text-ink',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function PreviewFrame({
  entity,
  id,
  title,
}: Readonly<{ entity: ContentEntity; id: string; title: string }>) {
  const [device, setDevice] = useState<(typeof devices)[number]['key']>('seluler');
  const [theme, setTheme] = useState<(typeof themes)[number]['key']>('terang');
  const size = devices.find((item) => item.key === device) ?? devices[0];
  return (
    <div className="grid min-w-0 gap-4">
      <div className="flex flex-wrap gap-4">
        <Choices label="Ukuran layar" options={devices} value={device} onChange={setDevice} />
        <Choices label="Tema" options={themes} value={theme} onChange={setTheme} />
      </div>
      <div
        role="region"
        aria-label="Bingkai pratinjau"
        tabIndex={0}
        className="overflow-x-auto rounded-lg border-2 border-line bg-slot p-3"
      >
        <iframe
          key={theme}
          title={`Pratinjau ${title}`}
          src={`/admin/pratinjau/${entity}/${id}?tema=${theme}`}
          width={size.width}
          height={size.height}
          className="mx-auto block max-w-none border-2 border-line bg-page"
        />
      </div>
    </div>
  );
}
