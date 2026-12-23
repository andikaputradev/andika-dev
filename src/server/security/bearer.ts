import 'server-only';
import { createHash, timingSafeEqual } from 'node:crypto';

export function hasBearer(header: string | null, secret: string): boolean {
  const received = createHash('sha256')
    .update(header ?? '')
    .digest();
  const expected = createHash('sha256').update(`Bearer ${secret}`).digest();
  return timingSafeEqual(received, expected);
}
