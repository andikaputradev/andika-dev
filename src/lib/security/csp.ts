type CspVariant = 'public' | 'contact' | 'admin' | 'preview';

interface CspOptions {
  variant: CspVariant;
  nonce?: string;
  development?: boolean;
  secure?: boolean;
}

const MEDIA_DELIVERY = 'https://res.cloudinary.com';
const MEDIA_API = 'https://api.cloudinary.com';
const CHALLENGE = 'https://challenges.cloudflare.com';

export function buildCsp({
  variant,
  nonce,
  development = false,
  secure = true,
}: CspOptions): string {
  if (variant !== 'public' && nonce === undefined) {
    throw new Error(`CSP ${variant} memerlukan nonce`);
  }
  const isPublic = variant === 'public';
  const isContact = variant === 'contact';
  const forVisitors = isPublic || isContact;
  const devEval = development ? ["'unsafe-eval'"] : [];
  const devSocket = development ? ['ws:'] : [];
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': isPublic
      ? ["'self'", "'unsafe-inline'", ...devEval]
      : [
          "'self'",
          `'nonce-${String(nonce)}'`,
          "'strict-dynamic'",
          ...(isContact ? [CHALLENGE] : []),
          ...devEval,
        ],
    'style-src':
      isPublic || development
        ? ["'self'", "'unsafe-inline'"]
        : ["'self'", `'nonce-${String(nonce)}'`],
    'style-src-attr': ["'unsafe-inline'"],
    'img-src': forVisitors
      ? ["'self'", 'data:', MEDIA_DELIVERY]
      : ["'self'", 'blob:', 'data:', MEDIA_DELIVERY],
    'font-src': ["'self'"],
    'connect-src': forVisitors ? ["'self'", ...devSocket] : ["'self'", MEDIA_API, ...devSocket],
    'media-src': forVisitors ? ["'none'"] : ["'self'", 'blob:', MEDIA_DELIVERY],
    'frame-src': isContact ? [CHALLENGE] : isPublic ? ["'none'"] : ["'self'"],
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
