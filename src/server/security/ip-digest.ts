import 'server-only';
import { createHmac } from 'node:crypto';
import { isIPv6 } from 'node:net';

const DIGEST_LENGTH = 32;
const NETWORK_GROUPS = 4;

export function networkOf(ip: string): string {
  if (!isIPv6(ip)) return ip;
  const mapped = /^::ffff:(\d+(?:\.\d+){3})$/i.exec(ip)?.[1];
  if (mapped !== undefined) return mapped;
  const [head = '', tail] = ip.split('::');
  const before = head === '' ? [] : head.split(':');
  const after = tail === undefined || tail === '' ? [] : tail.split(':');
  const filler = Array.from({ length: Math.max(0, 8 - before.length - after.length) }, () => '0');
  return [...before, ...filler, ...after]
    .slice(0, NETWORK_GROUPS)
    .map((group) => Number.parseInt(group, 16).toString(16))
    .join(':');
}

export function dailyDigest(secret: string, purpose: string, value: string, now: Date): string {
  const day = now.toISOString().slice(0, 10);
  const key = createHmac('sha256', secret).update(`${purpose}:${day}`).digest();
  return createHmac('sha256', key).update(value).digest('hex').slice(0, DIGEST_LENGTH);
}
