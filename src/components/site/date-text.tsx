import { formatDate } from '@/lib/time';

export function DateText({ value }: Readonly<{ value: string }>) {
  return <time dateTime={value}>{formatDate(new Date(value))}</time>;
}
