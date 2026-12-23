import 'server-only';
import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { env } from '@/config/env';

const MAX_AGE_SECONDS = 300;

export function cachedRead<Args extends readonly (string | number)[], Result>(
  name: string,
  tags: readonly string[],
  read: (...args: Args) => Promise<Result>,
): (...args: Args) => Promise<Result> {
  const release = env.VERCEL_GIT_COMMIT_SHA ?? 'lokal';
  return cache((...args: Args) =>
    unstable_cache(() => read(...args), [name, release, env.SITE_STAGE, ...args.map(String)], {
      tags: [...tags],
      revalidate: MAX_AGE_SECONDS,
    })(),
  );
}
