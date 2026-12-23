import { getContainer } from '@/server/app-container';
import { currentSession } from '@/server/auth/session';
import { AppError } from '@/server/errors';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const noStore = { 'Cache-Control': 'private, no-store' };

function toStream(rows: AsyncGenerator<string>): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    async pull(controller) {
      const next = await rows.next();
      if (next.done === true) controller.close();
      else controller.enqueue(encoder.encode(next.value));
    },
    async cancel() {
      await rows.return(undefined);
    },
  });
}

export async function GET(request: Request): Promise<Response> {
  const session = await currentSession();
  if (session?.twoFactorEnabled !== true) {
    return new Response(null, { status: 401, headers: noStore });
  }
  const { clock, services } = getContainer();
  const token = new URL(request.url).searchParams.get('token') ?? '';
  try {
    const rows = services.leads.exportRows(token, session.sessionId);
    const date = clock.now().toISOString().slice(0, 10);
    return new Response(toStream(rows), {
      headers: {
        ...noStore,
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="leads-${date}.csv"`,
      },
    });
  } catch (error) {
    if (!(error instanceof AppError)) throw error;
    return new Response('Tautan ekspor tidak berlaku lagi. Ulangi dari halaman Leads.', {
      status: error.status,
      headers: { ...noStore, 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}
