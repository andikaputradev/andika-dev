export function indexingOpen(env: {
  SITE_INDEXING?: string | undefined;
  VERCEL_ENV?: string | undefined;
}): boolean {
  return (
    env.SITE_INDEXING === 'enabled' &&
    (env.VERCEL_ENV === undefined || env.VERCEL_ENV === 'production')
  );
}
