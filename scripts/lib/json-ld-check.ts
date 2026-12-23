const forbiddenTypes = new Set([
  'FAQPage',
  'HowTo',
  'SearchAction',
  'Review',
  'AggregateRating',
  'LocalBusiness',
]);
const urlKeys = new Set(['@id', 'url', 'contentUrl', 'item', 'sameAs', 'thumbnailUrl']);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?$/;

interface Walked {
  ids: string[];
  references: string[];
  problems: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function checkText(key: string, value: string, origin: string, problems: string[]): void {
  if (value.trim() === '') problems.push(`${key}: teks kosong`);
  if (/<\/?[a-z][^>]*>/i.test(value)) problems.push(`${key}: memuat HTML`);
  if (urlKeys.has(key) && !value.startsWith('https://') && !value.startsWith(`${origin}/`)) {
    problems.push(`${key}: bukan URL https absolut (${value})`);
  }
  if (/^date[A-Z]/.test(key) && !ISO_DATE.test(value)) {
    problems.push(`${key}: bukan tanggal ISO 8601 (${value})`);
  }
}

function walk(key: string, value: unknown, origin: string, state: Walked): void {
  if (typeof value === 'string') {
    checkText(key, value, origin, state.problems);
  } else if (Array.isArray(value)) {
    for (const item of value) walk(key, item, origin, state);
  } else if (isRecord(value)) {
    const id = value['@id'];
    const keys = Object.keys(value);
    if (typeof id === 'string') (keys.length === 1 ? state.references : state.ids).push(id);
    const type = value['@type'];
    if (typeof type === 'string' && forbiddenTypes.has(type)) {
      state.problems.push(`@type: ${type} dilarang`);
    }
    for (const child of keys) walk(child, value[child], origin, state);
  } else if (value === null) {
    state.problems.push(`${key}: bernilai null`);
  }
}

export function graphProblems(graph: unknown, origin: string): string[] {
  if (!isRecord(graph) || graph['@context'] !== 'https://schema.org') {
    return ['@context bukan https://schema.org'];
  }
  if (!Array.isArray(graph['@graph']) || graph['@graph'].length === 0) return ['@graph kosong'];
  const state: Walked = { ids: [], references: [], problems: [] };
  walk('@graph', graph['@graph'], origin, state);
  const known = new Set(state.ids);
  const duplicates = state.ids.filter((id, index) => state.ids.indexOf(id) !== index);
  return [
    ...state.problems,
    ...duplicates.map((id) => `@id ganda: ${id}`),
    ...[...new Set(state.references)]
      .filter((id) => !known.has(id))
      .map((id) => `rujukan tidak ditemukan: ${id}`),
  ];
}
