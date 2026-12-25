import { CARD_PREFIX, cardSize } from '../../../src/lib/seo/social-card';

const MAX_CARD_BYTES = 600_000;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export interface FetchedImage {
  url: string;
  status: number;
  type: string;
  body: Buffer;
}

export function imageProblems({ url, status, type, body }: FetchedImage): string[] {
  if (status !== 200) return [`gambar ${url} memberi ${String(status)}`];
  if (!new URL(url).pathname.startsWith(`${CARD_PREFIX}/`)) return [];
  if (type !== 'image/png' || !body.subarray(0, 8).equals(PNG_SIGNATURE)) {
    return [`kartu ${url} bukan PNG`];
  }
  const width = body.readUInt32BE(16);
  const height = body.readUInt32BE(20);
  return [
    ...(width === cardSize.width && height === cardSize.height
      ? []
      : [`kartu ${url} berukuran ${String(width)}x${String(height)}`]),
    ...(body.length < MAX_CARD_BYTES ? [] : [`kartu ${url} seberat ${String(body.length)} byte`]),
  ];
}
