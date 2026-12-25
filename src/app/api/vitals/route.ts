import { acceptBeacon } from '@/features/measurement/public';

export const dynamic = 'force-dynamic';

export function POST(request: Request): Promise<Response> {
  return acceptBeacon(request, 'recordVitals');
}
