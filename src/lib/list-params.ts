import {
  createLoader,
  createSerializer,
  parseAsBoolean,
  parseAsInteger,
  parseAsNumberLiteral,
  parseAsString,
  parseAsStringLiteral,
} from 'nuqs/server';
import { listSorts } from '@/features/content/entities';
import { leadStatuses } from '@/features/leads/model';
import { eventNames, measurementRanges } from '@/features/measurement/model';
import { mediaSorts } from '@/features/media/model';

const pageParams = {
  page: parseAsInteger.withDefault(1),
  per: parseAsNumberLiteral([20, 50, 100]).withDefault(20),
};
const query = parseAsString.withDefault('');
const direction = parseAsStringLiteral(['asc', 'desc']).withDefault('desc');

export const contentListParams = {
  ...pageParams,
  q: query,
  status: parseAsStringLiteral(['draft', 'scheduled', 'published']),
  sampah: parseAsBoolean.withDefault(false),
  urut: parseAsStringLiteral(listSorts).withDefault('updated'),
  arah: direction,
};
export const loadContentList = createLoader(contentListParams);
export const contentListHref = createSerializer(contentListParams);

export const mediaListParams = {
  page: parseAsInteger.withDefault(1),
  per: parseAsNumberLiteral([24, 48, 96]).withDefault(24),
  q: query,
  tipe: parseAsStringLiteral(['image', 'video']),
  pakai: parseAsStringLiteral(['used', 'unused']),
  tanpaAlt: parseAsBoolean.withDefault(false),
  sampah: parseAsBoolean.withDefault(false),
  urut: parseAsStringLiteral(mediaSorts).withDefault('newest'),
  tampil: parseAsStringLiteral(['kisi', 'daftar']).withDefault('kisi'),
};
export const loadMediaList = createLoader(mediaListParams);
export const mediaListHref = createSerializer(mediaListParams);

export const redirectListParams = {
  ...pageParams,
  q: query,
  sumber: parseAsStringLiteral(['manual', 'slug_change', 'import']),
  urut: parseAsStringLiteral(['updated', 'from']).withDefault('updated'),
  arah: direction,
};
export const loadRedirectList = createLoader(redirectListParams);
export const redirectListHref = createSerializer(redirectListParams);

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export function dateParam(value: string): string | null {
  return datePattern.test(value) && !Number.isNaN(Date.parse(value)) ? value : null;
}

export const leadListParams = {
  ...pageParams,
  q: query,
  status: parseAsStringLiteral(leadStatuses),
  dari: query,
  sampai: query,
  utm: query,
};
export const loadLeadList = createLoader(leadListParams);
export const leadListHref = createSerializer(leadListParams);

export const auditListParams = {
  ...pageParams,
  aksi: query,
  entitas: query,
  id: query,
  dari: query,
  sampai: query,
};
export const loadAuditList = createLoader(auditListParams);
export const auditListHref = createSerializer(auditListParams);

export const measurementParams = {
  hari: parseAsNumberLiteral(measurementRanges).withDefault(30),
  kejadian: parseAsStringLiteral(eventNames).withDefault('wa_click'),
};
export const loadMeasurement = createLoader(measurementParams);
