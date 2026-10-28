import { env } from '@/config/env';

export const dynamic = 'force-dynamic';

export function GET(): Response {
  return Response.json(
    { status: 'ok', release: env.VERCEL_GIT_COMMIT_SHA ?? 'local' },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
