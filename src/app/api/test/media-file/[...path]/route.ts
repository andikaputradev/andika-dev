import { getContainer } from '@/server/app-container';
import { asFakeStorage } from '@/server/media/create-storage';
import { FORMAT_SUFFIX, namedTransformations } from '@/lib/media/transformations';

export const dynamic = 'force-dynamic';

const allowed = new Set(namedTransformations.map((item) => `t_${item.name}`));

export async function GET(
  _request: Request,
  { params }: RouteContext<'/api/test/media-file/[...path]'>,
): Promise<Response> {
  const storage = asFakeStorage(getContainer().storage);
  if (storage === undefined) return new Response(null, { status: 404 });
  const [kind, action, transformation = '', suffix, version = '', ...rest] = (await params).path;
  if (kind !== 'image' || action !== 'upload' || suffix !== FORMAT_SUFFIX) {
    return new Response(null, { status: 404 });
  }
  if (!allowed.has(transformation) || !/^v\d+$/.test(version)) {
    return new Response(null, { status: 401 });
  }
  const stored = await storage.readFile(rest.map(decodeURIComponent).join('/'));
  if (stored === undefined) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(stored.bytes), {
    headers: { 'Content-Type': stored.type, 'Cache-Control': 'private, max-age=300' },
  });
}
