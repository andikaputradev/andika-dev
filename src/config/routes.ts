export const internalRoutePrefixes = ['/design'] as const;

export const nonIndexableRoutePrefixes = ['/admin', '/api', ...internalRoutePrefixes] as const;

export function isIndexablePath(pathname: string): boolean {
  return !nonIndexableRoutePrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
