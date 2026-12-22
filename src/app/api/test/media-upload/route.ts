import { getContainer } from '@/server/app-container';
import { asFakeStorage } from '@/server/media/create-storage';

export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  const storage = asFakeStorage(getContainer().storage);
  if (storage === undefined) return new Response(null, { status: 404 });
  const form = await request.formData();
  const file = form.get('file');
  const apiKey = form.get('api_key');
  const signature = form.get('signature');
  if (!(file instanceof File) || typeof apiKey !== 'string' || typeof signature !== 'string') {
    return Response.json({ error: { message: 'Permintaan tidak lengkap' } }, { status: 400 });
  }
  const params: Record<string, string> = {};
  for (const [key, value] of form) {
    if (typeof value === 'string' && key !== 'api_key' && key !== 'signature') params[key] = value;
  }
  const result = await storage.acceptUpload({
    params,
    apiKey,
    signature,
    file: Buffer.from(await file.arrayBuffer()),
  });
  return result.ok
    ? Response.json({ public_id: result.resource.publicId, version: result.resource.version })
    : Response.json({ error: { message: result.message } }, { status: result.status });
}
