import { getContainer } from '@/server/app-container';

export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'no-store' };

export async function GET(): Promise<Response> {
  try {
    const status = await getContainer().services.health.check();
    return Response.json(status, { status: status.status === 'ok' ? 200 : 503, headers });
  } catch (error) {
    getContainer().logger.error({ err: error }, 'Pemeriksaan kesiapan gagal');
    return Response.json({ status: 'degraded', database: 'down' }, { status: 503, headers });
  }
}
