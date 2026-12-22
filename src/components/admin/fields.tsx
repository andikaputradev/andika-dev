import type { ReactNode } from 'react';
import { fieldId, type Binding } from '@/lib/form';
import { cn } from '@/lib/utils';

interface FieldFrame {
  name: string;
  label: string;
  hint?: ReactNode;
  errors?: readonly string[] | undefined;
  required?: boolean;
  className?: string;
  hideLabel?: boolean;
}

interface ControlProps {
  id: string;
  name: string;
  'aria-describedby': string | undefined;
  'aria-invalid': true | undefined;
  'aria-required': true | undefined;
}

export const controlClass =
  'w-full rounded-md border-2 border-line bg-surface px-3 text-base text-ink placeholder:text-ink-muted aria-invalid:border-danger disabled:cursor-not-allowed disabled:bg-slot';

export function Field({
  name,
  label,
  hint,
  errors,
  required = false,
  className,
  hideLabel = false,
  aside,
  children,
}: FieldFrame & { aside?: ReactNode; children: (control: ControlProps) => ReactNode }) {
  const id = fieldId(name);
  const hintId = `${id}-petunjuk`;
  const errorId = `${id}-galat`;
  const invalid = errors !== undefined && errors.length > 0;
  const described = [hint !== undefined && hintId, invalid && errorId].filter(Boolean).join(' ');
  return (
    <div className={cn('grid content-start gap-1.5', className)} data-field={name}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className={cn('type-label', hideLabel && 'sr-only')}>
          {label}
          {required ? <span className="text-ink-muted"> (wajib)</span> : null}
        </label>
        {aside}
      </div>
      {children({
        id,
        name,
        'aria-describedby': described === '' ? undefined : described,
        'aria-invalid': invalid ? true : undefined,
        'aria-required': required ? true : undefined,
      })}
      {hint === undefined ? null : (
        <p id={hintId} className="text-sm text-ink-muted">
          {hint}
        </p>
      )}
      {invalid ? (
        <p id={errorId} className="text-sm font-semibold text-danger">
          {label}: {errors.join(', ')}
        </p>
      ) : null}
    </div>
  );
}

function Counter({ length, max }: Readonly<{ length: number; max: number }>) {
  return (
    <span className={cn('text-xs tabular-nums', length > max ? 'text-danger' : 'text-ink-muted')}>
      {length}/{max}
    </span>
  );
}

type InputKind = 'text' | 'email' | 'url' | 'date' | 'datetime-local' | 'password' | 'search';

export interface TextFieldProps extends Omit<FieldFrame, 'name' | 'errors'>, Binding<string> {
  type?: InputKind;
  max?: number;
  autoComplete?: string;
  inputMode?: 'text' | 'numeric' | 'tel' | 'url' | 'email';
  placeholder?: string;
  disabled?: boolean;
  list?: string;
  onBlur?: () => void;
}

export function TextField({
  value,
  onChange,
  type = 'text',
  max,
  autoComplete = 'off',
  inputMode,
  placeholder,
  disabled,
  list,
  onBlur,
  ...frame
}: TextFieldProps) {
  return (
    <Field
      {...frame}
      aside={max === undefined ? null : <Counter length={Array.from(value).length} max={max} />}
    >
      {(control) => (
        <input
          {...control}
          type={type}
          value={value}
          autoComplete={autoComplete}
          inputMode={inputMode}
          placeholder={placeholder}
          disabled={disabled}
          list={list}
          onBlur={onBlur}
          onChange={(event) => {
            onChange(event.target.value);
          }}
          className={cn(controlClass, 'h-11')}
        />
      )}
    </Field>
  );
}

export interface TextAreaFieldProps extends Omit<FieldFrame, 'name' | 'errors'>, Binding<string> {
  max?: number;
  rows?: number;
  placeholder?: string;
}

export function TextAreaField({
  value,
  onChange,
  max,
  rows = 4,
  placeholder,
  ...frame
}: TextAreaFieldProps) {
  return (
    <Field
      {...frame}
      aside={max === undefined ? null : <Counter length={Array.from(value).length} max={max} />}
    >
      {(control) => (
        <textarea
          {...control}
          rows={rows}
          value={value}
          placeholder={placeholder}
          onChange={(event) => {
            onChange(event.target.value);
          }}
          className={cn(controlClass, 'py-2')}
        />
      )}
    </Field>
  );
}

export interface NumberFieldProps
  extends Omit<FieldFrame, 'name' | 'errors'>, Binding<number | null> {
  disabled?: boolean;
  grouped?: boolean;
}

const grouping = new Intl.NumberFormat('id-ID');

export function NumberField({
  value,
  onChange,
  disabled,
  grouped = false,
  ...frame
}: NumberFieldProps) {
  return (
    <Field {...frame}>
      {(control) => (
        <input
          {...control}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          disabled={disabled}
          value={value === null ? '' : grouped ? grouping.format(value) : String(value)}
          onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, '').slice(0, 12);
            onChange(digits === '' ? null : Number(digits));
          }}
          className={cn(controlClass, 'h-11 tabular-nums')}
        />
      )}
    </Field>
  );
}

export interface Option {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectFieldProps<Value extends string>
  extends Omit<FieldFrame, 'name' | 'errors'>, Binding<Value> {
  options: readonly Option[];
  disabled?: boolean;
}

export function SelectField<Value extends string>({
  value,
  onChange,
  options,
  disabled,
  ...frame
}: SelectFieldProps<Value>) {
  return (
    <Field {...frame}>
      {(control) => (
        <select
          {...control}
          value={value}
          disabled={disabled}
          onChange={(event) => {
            onChange(event.target.value as Value);
          }}
          className={cn(controlClass, 'h-11')}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

export function optionsOf<Value extends string>(labels: Readonly<Record<Value, string>>): Option[] {
  return (Object.entries(labels) as [Value, string][]).map(([value, label]) => ({ value, label }));
}

interface CheckboxFieldProps extends Omit<FieldFrame, 'name' | 'errors'>, Binding<boolean> {
  disabled?: boolean;
}

export function CheckboxField({
  name,
  label,
  hint,
  errors,
  value,
  onChange,
  disabled,
  className,
}: CheckboxFieldProps) {
  const id = fieldId(name);
  const invalid = errors !== undefined && errors.length > 0;
  const described = [hint !== undefined && `${id}-petunjuk`, invalid && `${id}-galat`]
    .filter(Boolean)
    .join(' ');
  return (
    <div className={cn('grid gap-1', className)} data-field={name}>
      <label className="flex min-h-11 items-center gap-3">
        <input
          id={id}
          name={name}
          type="checkbox"
          checked={value}
          disabled={disabled}
          aria-describedby={described === '' ? undefined : described}
          aria-invalid={invalid ? true : undefined}
          onChange={(event) => {
            onChange(event.target.checked);
          }}
          className="size-5 shrink-0 accent-action"
        />
        <span>{label}</span>
      </label>
      {hint === undefined ? null : (
        <p id={`${id}-petunjuk`} className="ps-8 text-sm text-ink-muted">
          {hint}
        </p>
      )}
      {invalid ? (
        <p id={`${id}-galat`} className="ps-8 text-sm font-semibold text-danger">
          {label}: {errors.join(', ')}
        </p>
      ) : null}
    </div>
  );
}

export function Fieldset({
  legend,
  hint,
  className,
  children,
}: Readonly<{ legend: string; hint?: ReactNode; className?: string; children: ReactNode }>) {
  return (
    <fieldset
      className={cn('min-w-0 rounded-lg border-2 border-line-soft bg-surface p-4', className)}
    >
      <legend className="px-2 text-lg font-bold">{legend}</legend>
      {hint === undefined ? null : <p className="mb-4 text-sm text-ink-muted">{hint}</p>}
      <div className="grid gap-5">{children}</div>
    </fieldset>
  );
}
