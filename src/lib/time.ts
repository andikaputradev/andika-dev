const SITE_TIME_ZONE = 'Asia/Jakarta';
const OFFSET = '+07:00';
const DAY_MS = 86_400_000;

const dateTime = new Intl.DateTimeFormat('id-ID', {
  timeZone: SITE_TIME_ZONE,
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const dateOnly = new Intl.DateTimeFormat('id-ID', {
  timeZone: SITE_TIME_ZONE,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const inputParts = new Intl.DateTimeFormat('en-CA', {
  timeZone: SITE_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function formatDateTime(value: Date): string {
  return `${dateTime.format(value)} WIB`;
}

export function formatDate(value: Date): string {
  return dateOnly.format(value);
}

export function siteDay(value: Date): string {
  return toInputDateTime(value).slice(0, 10);
}

export function addDays(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

export function startOfDay(date: string): Date {
  return new Date(`${date}T00:00:00.000${OFFSET}`);
}

export function endOfDay(date: string): Date {
  return new Date(startOfDay(date).getTime() + DAY_MS);
}

export function toInputDateTime(value: Date): string {
  const parts = new Map(inputParts.formatToParts(value).map((part) => [part.type, part.value]));
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.get(type) ?? '';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
}

export function fromInputDateTime(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}:00.000${OFFSET}`);
  return Number.isNaN(parsed.getTime()) || toInputDateTime(parsed) !== value ? null : parsed;
}

const timeOnly = new Intl.DateTimeFormat('id-ID', {
  timeZone: SITE_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function formatTime(value: Date): string {
  return `${timeOnly.format(value)} WIB`;
}
