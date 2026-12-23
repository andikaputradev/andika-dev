import { getContainer } from '@/server/app-container';
import { hasBearer } from '@/server/security/bearer';
import { isJobName } from '@/server/services/job-service';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const headers = { 'Cache-Control': 'no-store' };

export async function GET(
  request: Request,
  { params }: RouteContext<'/api/cron/[job]'>,
): Promise<Response> {
  const { config, services } = getContainer();
  if (!hasBearer(request.headers.get('authorization'), config.cronSecret)) {
    return Response.json({ status: 'unauthorized' }, { status: 401, headers });
  }
  const { job } = await params;
  if (!isJobName(job)) {
    return Response.json({ status: 'unknown_job' }, { status: 404, headers });
  }
  const result = await services.jobs.run(job);
  return Response.json(result, { status: result.status === 'failed' ? 500 : 200, headers });
}
