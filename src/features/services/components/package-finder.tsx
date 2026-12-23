'use client';

import { useEffect, useRef, useState } from 'react';
import { SiteLink } from '@/components/site/site-link';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { signal } from '@/features/measurement/client/signal';
import { finderMessage, type FinderOption } from '../domain/finder-model';

interface ChoiceProps {
  name: string;
  value: string;
  label: string;
  checked: boolean;
  onSelect: (value: string) => void;
}

function Choice({ name, value, label, checked, onSelect }: Readonly<ChoiceProps>) {
  return (
    <label className="choice">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => {
          onSelect(value);
        }}
      />
      {label}
    </label>
  );
}

const readiness = [
  { id: 'sudah', label: 'Sudah' },
  { id: 'belum', label: 'Belum' },
] as const;

export function PackageFinder({
  options,
  brand,
  whatsappBase,
}: Readonly<{ options: readonly FinderOption[]; brand: string; whatsappBase: string }>) {
  const [needId, setNeedId] = useState<string>();
  const [purposeId, setPurposeId] = useState<string>();
  const [ready, setReady] = useState<string>();
  const need = options.find((option) => option.id === needId);
  const purpose = need?.purposes.find((option) => option.id === purposeId);
  const done = need !== undefined && purpose !== undefined && ready !== undefined;
  const reported = useRef(false);

  useEffect(() => {
    if (!done || reported.current) return;
    reported.current = true;
    signal('package_finder_complete', need.service);
  }, [done, need]);

  return (
    <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
      <div className="grid content-start gap-8">
        <fieldset>
          <legend className="mb-3 text-lg font-bold">1. Apa yang Anda butuhkan?</legend>
          <div className="grid gap-3 md:grid-cols-2">
            {options.map(({ id, label }) => (
              <Choice
                key={id}
                name="kebutuhan"
                value={id}
                label={label}
                checked={id === needId}
                onSelect={(value) => {
                  setNeedId(value);
                  setPurposeId(undefined);
                }}
              />
            ))}
          </div>
        </fieldset>
        <fieldset disabled={need === undefined}>
          <legend className="mb-3 text-lg font-bold">2. Untuk apa?</legend>
          {need === undefined ? (
            <p className="text-ink-muted">Pilihan muncul setelah pertanyaan pertama dijawab.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {need.purposes.map(({ id, label }) => (
                <Choice
                  key={id}
                  name="tujuan"
                  value={id}
                  label={label}
                  checked={id === purposeId}
                  onSelect={setPurposeId}
                />
              ))}
            </div>
          )}
        </fieldset>
        <fieldset>
          <legend className="mb-3 text-lg font-bold">3. Konten dan berkas sudah siap?</legend>
          <div className="grid gap-3 md:grid-cols-2">
            {readiness.map(({ id, label }) => (
              <Choice
                key={id}
                name="kesiapan"
                value={id}
                label={label}
                checked={id === ready}
                onSelect={setReady}
              />
            ))}
          </div>
        </fieldset>
      </div>
      <div data-layanan={need?.service} className="cut-plate outlined cut-lg self-start p-6 md:p-8">
        <h3 className="type-h3">Nota estimasi</h3>
        <div aria-live="polite" className="mt-4 min-h-72">
          {done ? (
            <div className="grid gap-5">
              <dl className="grid gap-3">
                {[
                  ['Kebutuhan', `${need.label}, ${purpose.label.toLowerCase()}`],
                  ['Paket', purpose.result.packageName],
                  ['Waktu', purpose.result.duration ?? 'Tertulis di estimasi'],
                  ['Harga', purpose.result.price],
                ].map(([term, detail]) => (
                  <div
                    key={term}
                    className="flex flex-wrap justify-between gap-x-6 border-b border-line-soft pb-2"
                  >
                    <dt className="text-ink-muted">{term}</dt>
                    <dd className="font-bold">{detail}</dd>
                  </div>
                ))}
              </dl>
              {ready === 'belum' ? <p>{need.notReady}</p> : null}
              <p className="text-ink-muted">
                Harga akhir ditulis setelah ruang lingkup disepakati.
              </p>
              <WhatsAppLink
                href={`${whatsappBase}${encodeURIComponent(
                  finderMessage(brand, {
                    need: need.label,
                    purpose: purpose.label,
                    ready: ready === 'sudah',
                    packageName: purpose.result.packageName,
                  }),
                )}`}
              >
                Kirim nota lewat WhatsApp
              </WhatsAppLink>
              <SiteLink
                href={purpose.result.href}
                className="inline-flex min-h-11 items-center text-link underline"
              >
                Lihat isi paket {purpose.result.packageName}
              </SiteLink>
            </div>
          ) : (
            <p className="text-ink-muted">
              Jawab ketiga pertanyaan untuk melihat paket, kisaran harga, dan ringkasan yang siap
              dikirim.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
