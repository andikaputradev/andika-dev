import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const secretNames = [
  'BETTER_AUTH_SECRET',
  'CLOUDINARY_API_SECRET',
  'CRON_SECRET',
  'PREVIEW_TOKEN_SECRET',
  'DATABASE_URL',
  'DATABASE_URL_UNPOOLED',
  'SENTRY_AUTH_TOKEN',
  'IP_HASH_SECRET',
  'TURNSTILE_SECRET_KEY',
  'RESEND_API_KEY',
  'TELEGRAM_BOT_TOKEN',
] as const;

const patterns: readonly { label: string; pattern: RegExp }[] = [
  { label: 'URL kredensial Cloudinary', pattern: /cloudinary:\/\/\d+:[\w-]+@/ },
  { label: 'URL basis data', pattern: /postgres(?:ql)?:\/\/[^\s"'`]+:[^\s"'`]+@/ },
  { label: 'kunci privat', pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
];

const MIN_VALUE_LENGTH = 12;

interface Finding {
  file: string;
  reason: string;
}

export function scanText(
  text: string,
  env: Readonly<Record<string, string | undefined>>,
): string[] {
  const reasons: string[] = [];
  for (const name of secretNames) {
    if (new RegExp(`\\b${name}\\b`).test(text)) reasons.push(`nama ${name}`);
    const value = env[name];
    if (value !== undefined && value.length >= MIN_VALUE_LENGTH && text.includes(value)) {
      reasons.push(`nilai ${name}`);
    }
  }
  for (const { label, pattern } of patterns) if (pattern.test(text)) reasons.push(label);
  return reasons;
}

export function scanDirectory(
  directory: string,
  env: Readonly<Record<string, string | undefined>>,
) {
  const findings: Finding[] = [];
  const names = readdirSync(directory, { recursive: true, encoding: 'utf8' }).filter((name) =>
    /\.(?:js|css|map|json|txt|html)$/.test(name),
  );
  for (const name of names) {
    const path = join(directory, name);
    for (const reason of scanText(readFileSync(path, 'utf8'), env)) {
      findings.push({ file: relative(directory, path), reason });
    }
  }
  return { files: names.length, findings };
}
