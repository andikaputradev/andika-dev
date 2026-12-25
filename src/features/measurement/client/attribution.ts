import { sourceValue } from '@/lib/traffic-source';

const KEY = 'asal-kunjungan';

export interface Attribution {
  source: string;
  medium: string | null;
  campaign: string | null;
}

function landing(): Attribution | null {
  const query = new URLSearchParams(location.search);
  const source = sourceValue(query.get('utm_source'));
  return source === null
    ? null
    : {
        source,
        medium: sourceValue(query.get('utm_medium')),
        campaign: sourceValue(query.get('utm_campaign')),
      };
}

function referral(): Attribution | null {
  if (!URL.canParse(document.referrer)) return null;
  const { hostname, origin } = new URL(document.referrer);
  const source = origin === location.origin ? null : sourceValue(hostname);
  return source === null ? null : { source, medium: 'referral', campaign: null };
}

export function readAttribution(): Attribution | null {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    if (!Array.isArray(stored)) return null;
    const [source, medium, campaign] = stored.map((value) => sourceValue(String(value ?? '')));
    return source === null || source === undefined
      ? null
      : { source, medium: medium ?? null, campaign: campaign ?? null };
  } catch {
    return null;
  }
}

export function rememberAttribution(): void {
  const found = landing() ?? (readAttribution() === null ? referral() : null);
  if (found === null) return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify([found.source, found.medium, found.campaign]));
  } catch {
    return;
  }
}
