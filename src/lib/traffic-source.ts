const VALUE_PATTERN = /^[a-z0-9][a-z0-9 ._+-]{0,63}$/;

const knownSources = {
  google: /^(www\.)?google\.[a-z.]+$|^com\.google\./,
  bing: /^(www\.)?bing\.com$/,
  duckduckgo: /^(www\.)?duckduckgo\.com$/,
  instagram: /^(ig|(l|www)\.instagram\.com)$/,
  facebook: /^(fb|([a-z]+\.)?facebook\.com)$/,
  tiktok: /^(www\.)?tiktok\.com$/,
  youtube: /^(yt|(www\.|m\.)?youtube\.com|youtu\.be)$/,
  linkedin: /^(lnkd\.in|(www\.)?linkedin\.com)$/,
  github: /^(www\.)?github\.com$/,
  telegram: /^(tg|t\.me|web\.telegram\.org|org\.telegram\.messenger)$/,
  whatsapp: /^(wa|wa\.me|web\.whatsapp\.com|com\.whatsapp)$/,
} as const;

export const OTHER_SOURCE = 'lainnya';

export function sourceValue(value: string | null | undefined): string | null {
  const cleaned = value?.trim().toLowerCase() ?? '';
  return VALUE_PATTERN.test(cleaned) ? cleaned : null;
}

export function sourceGroup(value: string | null | undefined): string | null {
  if (value === null || value === undefined || value.trim() === '') return null;
  const cleaned = sourceValue(value);
  if (cleaned === null) return OTHER_SOURCE;
  const known = Object.entries(knownSources).find(
    ([name, pattern]) => name === cleaned || pattern.test(cleaned),
  );
  return known?.[0] ?? OTHER_SOURCE;
}
