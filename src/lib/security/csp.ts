export type CspVariant = 'public' | 'admin' | 'preview';

interface CspOptions {
  variant: CspVariant;
  nonce?: string;
  development?: boolean;
  secure?: boolean;
}

const MEDIA_DELIVERY = 'https://res.cloudinary.com';
const MEDIA_API = 'https://api.cloudinary.com';

export function buildCsp({
  variant,
  nonce,
  development = false,
  secure = true,
}: CspOptions): string {
  if (variant !== 'public' && nonce === undefined) {
    throw new Error('CSP admin memerlukan nonce');
  }
  const isPublic = variant === 'public';
  const devEval = development ? ["'unsafe-eval'"] : [];
  const devSocket = development ? ['ws:'] : [];
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': isPublic
      ? ["'self'", "'unsafe-inline'", ...devEval]
      : ["'self'", `'nonce-${String(nonce)}'`, "'strict-dynamic'", ...devEval],
    'style-src':
      isPublic || development
        ? ["'self'", "'unsafe-inline'"]
        : ["'self'", `'nonce-${String(nonce)}'`],
    'style-src-attr': ["'unsafe-inline'"],
    'img-src': isPublic
      ? ["'self'", 'data:', MEDIA_DELIVERY]
      : ["'self'", 'blob:', 'data:', MEDIA_DELIVERY],
    'font-src': ["'self'"],
    'connect-src': isPublic ? ["'self'", ...devSocket] : ["'self'", MEDIA_API, ...devSocket],
    'media-src': isPublic ? ["'none'"] : ["'self'", 'blob:', MEDIA_DELIVERY],
    'frame-src': isPublic ? ["'none'"] : ["'self'"],
    'object-src': ["'none'"],
    'base-uri': ["'none'"],
    'form-action': ["'self'"],
    'frame-ancestors': variant === 'preview' ? ["'self'"] : ["'none'"],
  };
  const serialized = Object.entries(directives).map(([name, values]) =>
    [name, ...values].join(' '),
  );
  return [...serialized, ...(secure ? ['upgrade-insecure-requests'] : [])].join('; ');
}
