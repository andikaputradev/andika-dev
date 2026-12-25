'use client';

import {
  startTransition,
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { readAttribution } from '@/features/measurement/client/attribution';
import { signal } from '@/features/measurement/client/signal';
import { fieldId } from '@/lib/form';
import { THANK_YOU_PATH } from '@/lib/routes';
import {
  consentText,
  leadFieldLabels,
  needsPurpose,
  OTHER_NEED,
  rejectionMessages,
  TRAP_FIELD,
  type LeadChannel,
  type LeadField,
  type LeadFieldErrors,
  type LeadFormState,
  type LeadNeed,
} from '../form-model';
import { submitLead } from '../public/submit-lead';
import { BotCheck } from './bot-check';

const idle: LeadFormState = { status: 'idle' };

const channelLabels: Record<LeadChannel, string> = { whatsapp: 'WhatsApp', email: 'Email' };

interface ControlProps {
  id: string;
  name: string;
  required: boolean;
  'aria-invalid': true | undefined;
  'aria-describedby': string | undefined;
}

function Field({
  name,
  errors,
  hint,
  optional = false,
  children,
}: Readonly<{
  name: LeadField;
  errors: LeadFieldErrors;
  hint?: string;
  optional?: boolean;
  children: (control: ControlProps) => ReactNode;
}>) {
  const id = fieldId(name);
  const error = errors[name];
  const described = [
    ...(hint === undefined ? [] : [`${id}-petunjuk`]),
    ...(error === undefined ? [] : [`${id}-galat`]),
  ];
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-bold">
        {leadFieldLabels[name]}
        {optional ? <span className="font-normal text-ink-muted"> (opsional)</span> : null}
      </label>
      {hint === undefined ? null : (
        <p id={`${id}-petunjuk`} className="text-sm text-ink-muted">
          {hint}
        </p>
      )}
      <FieldError id={id} error={error} />
      {children({
        id,
        name,
        required: !optional,
        'aria-invalid': error === undefined ? undefined : true,
        'aria-describedby': described.length === 0 ? undefined : described.join(' '),
      })}
    </div>
  );
}

function sentence(message: string): string {
  return `${message.charAt(0).toUpperCase()}${message.slice(1)}.`;
}

function FieldError({ id, error }: Readonly<{ id: string; error: string | undefined }>) {
  return error === undefined ? null : (
    <p id={`${id}-galat`} className="text-sm font-bold text-danger">
      <span className="sr-only">Galat: </span>
      {sentence(error)}
    </p>
  );
}

function Rejection({
  state,
  whatsapp,
}: Readonly<{ state: Extract<LeadFormState, { status: 'rejected' }>; whatsapp: string }>) {
  const ref = useRef<HTMLDivElement>(null);
  const { reason, reference, fieldErrors } = state;
  useEffect(() => {
    ref.current?.focus();
  }, [reference]);
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      className="grid gap-3 border-2 border-danger bg-page p-4"
    >
      <h3 className="font-bold text-danger">Pesan belum terkirim</h3>
      <p>{rejectionMessages[reason]}</p>
      {reason === 'invalid' ? (
        <ul>
          {Object.entries(fieldErrors).map(([field, message]) => (
            <li key={field}>
              <a
                href={`#${fieldId(field)}`}
                className="inline-flex min-h-8 items-center text-link underline"
              >
                {leadFieldLabels[field as LeadField].replace(/\?$/, '')}: {message}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <WhatsAppLink href={whatsapp} className="justify-self-start">
          Lanjutkan lewat WhatsApp
        </WhatsAppLink>
      )}
    </div>
  );
}

export function ContactForm({
  siteKey,
  policyPath,
  openedForm,
  needs,
  initial,
  whatsapp,
}: Readonly<{
  siteKey: string;
  policyPath: string;
  openedForm: string;
  needs: readonly LeadNeed[];
  initial: { need: string; pack: string };
  whatsapp: string;
}>) {
  const [state, dispatch, pending] = useActionState(submitLead, idle);
  const [channel, setChannel] = useState<LeadChannel>('whatsapp');
  const [needSlug, setNeedSlug] = useState(initial.need);
  const [started, setStarted] = useState(false);
  const [token, setToken] = useState('');
  const onToken = useCallback((value: string) => {
    setToken(value);
  }, []);
  const need = needs.find(({ slug }) => slug === needSlug);
  const errors = state.status === 'rejected' ? state.fieldErrors : {};
  const spentRound =
    state.status === 'rejected' && !['invalid', 'too_fast'].includes(state.reason)
      ? state.reference
      : '';
  const busy = pending || state.status === 'sent';

  useEffect(() => {
    if (state.status === 'rejected') signal('form_submit_error');
    if (state.status !== 'sent') return;
    signal('form_submit_success');
    window.location.assign(THANK_YOU_PATH);
  }, [state]);

  return (
    <form
      action={dispatch}
      noValidate
      aria-labelledby="judul-formulir"
      data-ukur="form_view"
      className="grid gap-6"
      onFocus={() => {
        setStarted(true);
      }}
      onSubmit={(event) => {
        event.preventDefault();
        if (busy) return;
        const data = new FormData(event.currentTarget);
        const origin = readAttribution();
        data.set('utm_source', origin?.source ?? '');
        data.set('utm_medium', origin?.medium ?? '');
        data.set('utm_campaign', origin?.campaign ?? '');
        startTransition(() => {
          dispatch(data);
        });
      }}
    >
      {state.status === 'rejected' ? <Rejection state={state} whatsapp={whatsapp} /> : null}
      <input type="hidden" name="formulir" value={openedForm} />
      <input type="hidden" name="turnstile" value={token} />
      <div aria-hidden="true" className="trap">
        <label htmlFor="kolom-kosong">Biarkan kosong</label>
        <input id="kolom-kosong" name={TRAP_FIELD} type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <Field name="nama" errors={errors}>
        {(control) => <input {...control} type="text" autoComplete="name" className="field" />}
      </Field>
      <fieldset className="grid gap-3">
        <legend className="mb-1.5 font-bold">{leadFieldLabels.saluran}</legend>
        <FieldError id={fieldId('saluran')} error={errors.saluran} />
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(channelLabels).map(([value, label], index) => (
            <label key={value} className="choice">
              <input
                {...(index === 0 ? { id: fieldId('saluran') } : {})}
                type="radio"
                name="saluran"
                value={value}
                checked={channel === value}
                onChange={() => {
                  setChannel(value as LeadChannel);
                }}
              />
              {label}
            </label>
          ))}
        </div>
        {channel === 'whatsapp' ? (
          <Field name="whatsapp" errors={errors} hint="Contoh: 0812 3456 7890">
            {(control) => (
              <input
                {...control}
                key="whatsapp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                className="field"
              />
            )}
          </Field>
        ) : (
          <Field name="email" errors={errors} hint="Contoh: nama@contoh.com">
            {(control) => (
              <input
                {...control}
                key="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                className="field"
              />
            )}
          </Field>
        )}
      </fieldset>
      <Field name="kebutuhan" errors={errors}>
        {(control) => (
          <select
            {...control}
            value={needSlug}
            onChange={(event) => {
              setNeedSlug(event.target.value);
            }}
            className="field"
          >
            <option value="">Pilih kebutuhan</option>
            {needs.map(({ slug, label }) => (
              <option key={slug} value={slug}>
                {label}
              </option>
            ))}
            <option value={OTHER_NEED}>Lainnya</option>
          </select>
        )}
      </Field>
      {need === undefined || need.packages.length === 0 ? null : (
        <Field name="paket" errors={errors} optional>
          {(control) => (
            <select
              {...control}
              key={need.slug}
              defaultValue={need.slug === initial.need ? initial.pack : ''}
              className="field"
            >
              <option value="">Belum tahu</option>
              {need.packages.map(({ slug, name }) => (
                <option key={slug} value={slug}>
                  {name}
                </option>
              ))}
            </select>
          )}
        </Field>
      )}
      {needsPurpose(need?.category ?? null) ? (
        <Field
          name="tujuan"
          errors={errors}
          hint="Tugas, skripsi, dan ujian kami tolak. Sebutkan proyek dan pemiliknya."
        >
          {(control) => <textarea {...control} rows={2} className="field" />}
        </Field>
      ) : null}
      <Field name="pesan" errors={errors} hint="Maksimal 2.000 karakter.">
        {(control) => <textarea {...control} rows={5} className="field" />}
      </Field>
      <div className="grid gap-1.5">
        <FieldError id={fieldId('persetujuan')} error={errors.persetujuan} />
        <div className="flex items-start gap-3">
          <input
            id={fieldId('persetujuan')}
            type="checkbox"
            name="persetujuan"
            value="ya"
            required
            aria-invalid={errors.persetujuan === undefined ? undefined : true}
            aria-describedby={
              errors.persetujuan === undefined ? undefined : `${fieldId('persetujuan')}-galat`
            }
            className="mt-0.5 size-6 shrink-0"
          />
          <p>
            <label htmlFor={fieldId('persetujuan')}>{consentText.before}</label>{' '}
            <a href={policyPath} target="_blank" className="text-link underline">
              {consentText.link}
              <span className="sr-only"> (membuka tab baru)</span>
            </a>
            .
          </p>
        </div>
      </div>
      <BotCheck siteKey={siteKey} active={started} round={spentRound} onToken={onToken} />
      <div className="grid gap-2">
        <button
          type="submit"
          aria-disabled={busy}
          className="cta cta-primary cut-plate outlined cut-sm justify-self-start"
        >
          {busy ? 'Mengirim pesan' : 'Kirim pesan'}
        </button>
        <p aria-live="polite" className="sr-only">
          {busy ? 'Pesan sedang dikirim.' : ''}
        </p>
      </div>
    </form>
  );
}
