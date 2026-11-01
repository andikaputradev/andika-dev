'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { useIsClient } from './use-is-client';

const options = [
  { value: 'light', label: 'Tema terang', Icon: Sun },
  { value: 'dark', label: 'Tema gelap', Icon: Moon },
  { value: 'system', label: 'Ikuti tema perangkat', Icon: Monitor },
] as const;

export function ThemeToggle({ className }: Readonly<{ className?: string }>) {
  const { theme, setTheme } = useTheme();
  const isClient = useIsClient();

  return (
    <div
      role="group"
      aria-label="Tema tampilan"
      className={cn('inline-flex divide-x-2 divide-line border-2 border-line', className)}
    >
      {options.map(({ value, label, Icon }) => {
        const pressed = isClient && theme === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={pressed}
            aria-label={label}
            title={label}
            onClick={() => {
              setTheme(value);
            }}
            className={cn(
              'inline-flex size-11 items-center justify-center',
              pressed ? 'bg-ink text-page' : 'text-ink',
            )}
          >
            <Icon aria-hidden="true" className="icon-sharp size-5" />
          </button>
        );
      })}
    </div>
  );
}
