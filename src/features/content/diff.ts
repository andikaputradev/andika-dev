export interface FieldChange {
  field: string;
  before: unknown;
  after: unknown;
}

function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  if (typeof value === 'object' && value !== null) {
    return `{${Object.entries(value)
      .filter(([, item]) => item !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([key, item]) => `${JSON.stringify(key)}:${stable(item)}`)
      .join(',')}}`;
  }
  return value === undefined ? 'undefined' : JSON.stringify(value);
}

export function sameValue(a: unknown, b: unknown): boolean {
  return stable(a) === stable(b);
}

export function changedFields(before: object, after: object): FieldChange[] {
  const left = before as Record<string, unknown>;
  const right = after as Record<string, unknown>;
  return [...new Set([...Object.keys(left), ...Object.keys(right)])]
    .filter((field) => !sameValue(left[field], right[field]))
    .map((field) => ({ field, before: left[field], after: right[field] }));
}

const auditableFields = new Set([
  'slug',
  'status',
  'category',
  'sortOrder',
  'priceIdr',
  'priceMinIdr',
  'priceMaxIdr',
  'priceUnit',
  'priceOnRequest',
  'noindex',
  'isFeatured',
  'active',
  'type',
  'cluster',
  'serviceCategory',
  'publicationPermission',
  'ownershipType',
  'clientDisplayConsent',
  'consentStatus',
  'sourceKind',
  'rating',
  'isDecorative',
  'statusCode',
  'fromPath',
  'toPath',
]);

export type AuditDiff = Record<string, { from: unknown; to: unknown } | 'diubah'>;

export function auditDiff(before: object, after: object): AuditDiff {
  return Object.fromEntries(
    changedFields(before, after).map(({ field, before: from, after: to }) => [
      field,
      auditableFields.has(field) ? { from: from ?? null, to: to ?? null } : 'diubah',
    ]),
  );
}
