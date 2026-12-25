'use client';

import { useState, type ReactNode } from 'react';
import { SiteLink } from '@/components/site/site-link';
import { priceScale } from '@/lib/design/price-scale';
import { formatRupiah } from '@/lib/format';
import { defaultModules, matchPackage, modules, type ModuleId } from '../domain/assembler';
import type { AssemblerCatalog } from '../domain/assembler-view';

function Line({ width }: Readonly<{ width: string }>) {
  return <span className="handset-line" style={{ inlineSize: width }} />;
}

const bays: Record<ModuleId, ReactNode> = {
  halaman: (
    <div className="grid grid-cols-3 gap-1.5">
      <Line width="100%" />
      <Line width="100%" />
      <Line width="100%" />
      <span className="col-span-3 grid gap-1.5">
        <Line width="90%" />
        <Line width="60%" />
      </span>
    </div>
  ),
  katalog: (
    <div className="grid grid-cols-3 gap-1.5">
      {[0, 1, 2].map((cell) => (
        <span key={cell} className="grid gap-1.5">
          <span className="block h-6 border-2 border-line bg-slot" />
          <Line width="70%" />
        </span>
      ))}
    </div>
  ),
  pendaftaran: (
    <div className="grid gap-1.5">
      <span className="block h-3.5 border-2 border-line" />
      <span className="block h-3.5 border-2 border-line" />
      <span className="block h-2.5 w-2/5 bg-action" />
    </div>
  ),
};

export function Assembler({ catalog }: Readonly<{ catalog: AssemblerCatalog }>) {
  const [installed, setInstalled] = useState<ReadonlySet<ModuleId>>(new Set(defaultModules));
  const match = catalog[matchPackage(installed)];

  function toggle(id: ModuleId) {
    setInstalled((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  return (
    <div className="cut-plate outlined cut-lg p-5 md:p-8">
      <div className="grid gap-x-8 gap-y-6 md:grid-cols-[1fr_auto]">
        <fieldset className="min-w-0">
          <legend className="type-h3">Rakit website Anda</legend>
          <p className="mt-1 text-ink-muted">Ketuk modul untuk memasang atau melepasnya.</p>
          <div className="mt-2 grid justify-items-start">
            {modules.map(({ id, label }) => (
              <div key={id} className="module-row">
                <input
                  id={`modul-${id}`}
                  type="checkbox"
                  checked={installed.has(id)}
                  onChange={() => {
                    toggle(id);
                  }}
                  className="klik-input sr-only"
                />
                <label htmlFor={`modul-${id}`} className="klik-stage">
                  <span aria-hidden="true" className="module-piece module-ghost">
                    {label}
                  </span>
                  <span className="module-piece klik-module">{label}</span>
                </label>
              </div>
            ))}
          </div>
        </fieldset>
        <div aria-hidden="true" className="handset hidden w-52 md:grid">
          <span className="flex items-center justify-between">
            <span className="block size-4 bg-action" />
            <Line width="35%" />
          </span>
          <span className="grid gap-1.5 py-2">
            <Line width="85%" />
            <Line width="55%" />
          </span>
          {modules.map(({ id }) => (
            <div key={id} className="bay" data-on={installed.has(id)}>
              {bays[id]}
            </div>
          ))}
          <span className="block h-6 border-2 border-line bg-signal" />
        </div>
      </div>
      <div className="mt-6 grid gap-3 border-t-2 border-line pt-5">
        <output
          htmlFor={modules.map(({ id }) => `modul-${id}`).join(' ')}
          className="grid min-h-16 gap-1"
        >
          <span>
            Paket yang cocok: <strong>{match.name}</strong>
          </span>
          <strong className="text-lg">{match.price}</strong>
        </output>
        <div aria-hidden="true">
          <div className="price-track">
            {match.bar === null ? null : (
              <span
                className="dimension-bar"
                data-open={match.bar.open ? 'end' : undefined}
                style={{
                  marginInlineStart: `${match.bar.start.toFixed(2)}%`,
                  inlineSize: `${match.bar.span.toFixed(2)}%`,
                }}
              />
            )}
          </div>
          <div className="mt-1 flex justify-between text-sm text-ink-muted">
            <span>{formatRupiah(priceScale.minimum)}</span>
            <span>{formatRupiah(priceScale.maximum)}</span>
          </div>
        </div>
        <p className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <span className="text-ink-muted">{match.duration}</span>
          <SiteLink
            href={match.href}
            className="inline-flex min-h-11 items-center font-bold text-link underline"
          >
            Lihat isi paket {match.name}
          </SiteLink>
        </p>
      </div>
    </div>
  );
}
