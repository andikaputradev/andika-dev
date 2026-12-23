const MAX_BYTES = 2048;
const AUTOMATED = /bot\b|crawler|spider|lighthouse/i;

export type BeaconBody =
  { ok: true; value: unknown } | { ok: false; status: 204 | 400 | 403 | 413 };

function declinesMeasurement(headers: Headers): boolean {
  return headers.get('dnt') === '1' || headers.get('sec-gpc') === '1';
}

function fromSameOrigin(headers: Headers): boolean {
  const site = headers.get('sec-fetch-site');
  if (site !== null) return site === 'same-origin';
  const origin = headers.get('origin') ?? '';
  return URL.canParse(origin) && new URL(origin).host === headers.get('host');
}

async function readLimited(request: Request): Promise<string | null> {
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BYTES) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  if (request.body !== null) {
    for await (const chunk of request.body) {
      size += chunk.byteLength;
      if (size > MAX_BYTES) return null;
      chunks.push(chunk);
    }
  }
  return Buffer.concat(chunks).toString('utf8');
}

export async function readBeacon(request: Request): Promise<BeaconBody> {
  const { headers } = request;
  if (!fromSameOrigin(headers)) return { ok: false, status: 403 };
  if (declinesMeasurement(headers) || AUTOMATED.test(headers.get('user-agent') ?? '')) {
    return { ok: false, status: 204 };
  }
  const body = await readLimited(request);
  if (body === null) return { ok: false, status: 413 };
  try {
    return { ok: true, value: JSON.parse(body) };
  } catch {
    return { ok: false, status: 400 };
  }
}
