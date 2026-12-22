import { deriveContent } from './rich-text/derive';
import type { RichTextDoc } from './rich-text/types';

const EMPTY = '(kosong)';

function isDoc(value: object): value is RichTextDoc {
  return 'type' in value && value.type === 'doc' && 'content' in value;
}

export function describeValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return EMPTY;
  if (typeof value === 'boolean') return value ? 'Ya' : 'Tidak';
  if (typeof value === 'number') return value.toLocaleString('id-ID');
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) {
    return value.length === 0 ? EMPTY : value.map((item) => describeValue(item)).join('\n');
  }
  if (typeof value !== 'object') return EMPTY;
  if (isDoc(value)) {
    const text = deriveContent(value).plainText;
    return text === '' ? EMPTY : text;
  }
  return Object.values(value)
    .filter((item) => item !== null && item !== '' && !(Array.isArray(item) && item.length === 0))
    .map((item) => (Array.isArray(item) ? `${item.length} butir` : describeValue(item)))
    .join(', ');
}
