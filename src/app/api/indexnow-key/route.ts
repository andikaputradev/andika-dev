import { env } from '@/config/env';

export function GET(): Response {
  const key = env.INDEXNOW_KEY;
  return key === undefined
    ? new Response(null, { status: 404 })
    : new Response(key, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
        },
      });
}
