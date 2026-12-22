import { sameValue } from './diff';

interface Identified {
  id: string | null;
  slug: string;
}

function isIdentified(value: unknown): value is Identified {
  return typeof value === 'object' && value !== null && 'id' in value && 'slug' in value;
}

function adoptIds(current: unknown, saved: unknown): unknown {
  if (!Array.isArray(current) || !Array.isArray(saved)) return current;
  const bySlug = new Map(saved.filter(isIdentified).map((item) => [item.slug, item.id]));
  return current.map((item: unknown) =>
    isIdentified(item) && item.id === null ? { ...item, id: bySlug.get(item.slug) ?? null } : item,
  );
}

export function mergeSaved<Input extends object>(current: Input, sent: Input, saved: Input): Input {
  if (sameValue(current, sent)) return saved;
  return Object.fromEntries(
    (Object.keys(saved) as (keyof Input & string)[]).map((field) => [
      field,
      sameValue(current[field], sent[field])
        ? saved[field]
        : adoptIds(current[field], saved[field]),
    ]),
  ) as Input;
}
