import 'server-only';
import { getServices } from '@/features/services/public';
import { getSitemap } from '@/features/site/public';
import { getContainer } from '@/server/app-container';
import { clientIp } from '@/server/auth/request-context';
import { describeError } from '@/server/logging/describe-error';
import { readBeacon } from '@/server/security/beacon';
import type { ListedSite, MeasurementOutcome } from '@/server/services/measurement-service';

const statuses: Record<MeasurementOutcome, number> = {
  recorded: 204,
  inactive: 204,
  unlisted: 204,
  invalid: 400,
  limited: 429,
};

async function listedSite(): Promise<ListedSite> {
  const [entries, services] = await Promise.all([getSitemap(), getServices()]);
  return {
    paths: new Set(entries.map(({ path }) => path)),
    services: new Set(services.map(({ slug }) => slug)),
  };
}

function answer(status: number): Response {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
}

export function measurementActive(): boolean {
  return getContainer().services.measurement.active;
}

export async function acceptBeacon(
  request: Request,
  kind: 'recordEvent' | 'recordVitals',
): Promise<Response> {
  const { logger, services } = getContainer();
  try {
    const body = await readBeacon(request);
    if (!body.ok) return answer(body.status);
    const record = services.measurement[kind];
    return answer(
      statuses[await record(body.value, await listedSite(), clientIp(request.headers))],
    );
  } catch (error) {
    logger.error(describeError(error), 'Pencatatan pengukuran gagal');
    return answer(503);
  }
}
