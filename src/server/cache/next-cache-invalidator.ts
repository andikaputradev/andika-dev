import 'server-only';
import { revalidateTag } from 'next/cache';
import type { CacheInvalidator } from '@/server/ports/cache-invalidator';

export const nextCacheInvalidator: CacheInvalidator = {
  invalidate: (tags) => {
    for (const tag of tags) revalidateTag(tag, { expire: 0 });
  },
};
