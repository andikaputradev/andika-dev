export type FieldErrors = Readonly<Record<string, readonly string[]>>;

type KeysOfType<Value, Wanted> = {
  [Key in keyof Value]-?: [Value[Key]] extends [Wanted]
    ? [Wanted] extends [Value[Key]]
      ? Key
      : never
    : never;
}[keyof Value] &
  string;

type ArrayKeys<Value> = {
  [Key in keyof Value]-?: Value[Key] extends readonly unknown[] ? Key : never;
}[keyof Value] &
  string;

type Item<Value> = Value extends readonly (infer Entry)[] ? Entry : never;

export interface Binding<Value> {
  name: string;
  value: Value;
  errors: readonly string[] | undefined;
  onChange: (next: Value) => void;
}

export interface FormApi<Value extends object> {
  value: Value;
  errors: FieldErrors;
  path: (field: string) => string;
  errorsOf: (field: string) => readonly string[] | undefined;
  set: <Key extends keyof Value>(field: Key, next: Value[Key]) => void;
  text: (field: KeysOfType<Value, string>) => Binding<string>;
  optional: (field: KeysOfType<Value, string | null>) => Binding<string>;
  amount: (field: KeysOfType<Value, number | null>) => Binding<number | null>;
  count: (field: KeysOfType<Value, number>) => Binding<number | null>;
  toggle: (field: KeysOfType<Value, boolean>) => Binding<boolean>;
  item: <Key extends ArrayKeys<Value>>(
    field: Key,
    index: number,
  ) => FormApi<Item<Value[Key]> & object>;
}

type Update<Value> = (change: (current: Value) => Value) => void;

export function createFormApi<Value extends object>(
  value: Value,
  errors: FieldErrors,
  update: Update<Value>,
  prefix = '',
): FormApi<Value> {
  const path = (field: string) => `${prefix}${field}`;
  const errorsOf = (field: string) => errors[path(field)];
  const set = <Key extends keyof Value>(field: Key, next: Value[Key]) => {
    update((current) => ({ ...current, [field]: next }));
  };
  const bind = <Next>(
    field: string,
    read: Next,
    write: (next: Next) => unknown,
  ): Binding<Next> => ({
    name: path(field),
    value: read,
    errors: errorsOf(field),
    onChange: (next) => {
      update((current) => ({ ...current, [field]: write(next) }));
    },
  });
  const same = <Next>(next: Next) => next;
  return {
    value,
    errors,
    path,
    errorsOf,
    set,
    text: (field) => bind(field, value[field] as string, same),
    optional: (field) =>
      bind(field, (value[field] as string | null) ?? '', (next) => (next === '' ? null : next)),
    amount: (field) => bind(field, value[field] as number | null, same),
    count: (field) => bind(field, value[field] as number | null, (next) => next ?? 0),
    toggle: (field) => bind(field, value[field] as boolean, same),
    item: (field, index) => {
      type Entry = Item<Value[typeof field]> & object;
      const entries = value[field] as readonly Entry[];
      const updateEntry: Update<Entry> = (change) => {
        update((current) => ({
          ...current,
          [field]: (current[field] as readonly Entry[]).map((entry, position) =>
            position === index ? change(entry) : entry,
          ),
        }));
      };
      return createFormApi(
        entries[index] as Entry,
        errors,
        updateEntry,
        `${path(field)}.${index}.`,
      );
    },
  };
}

export function narrowForm<Part extends object, Value extends Part>(
  form: FormApi<Value>,
): FormApi<Part> {
  return form as unknown as FormApi<Part>;
}

export function fieldId(name: string): string {
  return `isian-${name}`;
}
