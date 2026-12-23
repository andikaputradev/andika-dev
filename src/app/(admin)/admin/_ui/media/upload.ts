import type { ActionError } from '@/lib/action-result';
import { callAction } from '@/lib/call-action';
import type { MediaDto } from '@/features/media/model';
import { describeMime, mediaViolations } from '@/lib/media/limits';
import type { MediaEntity } from '@/lib/media/public-id';
import { createUploadIntent, registerMedia } from '../../_actions/media';

export interface Description {
  altText: string;
  isDecorative: boolean;
}

export type UploadPhase = 'uploading' | 'registering';

export class UploadError extends Error {
  readonly actionError: ActionError | undefined;

  constructor(message: string, actionError?: ActionError) {
    super(message);
    this.name = 'UploadError';
    this.actionError = actionError;
  }
}

async function imageSize(file: File): Promise<{ width: number; height: number } | null> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return { width: image.naturalWidth, height: image.naturalHeight };
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function inspectFile(file: File, videoEnabled: boolean): Promise<string | null> {
  const described = describeMime(file.type);
  if (described === undefined) {
    return 'Jenis berkas tidak diterima. Pakai JPG, PNG, WebP, atau AVIF.';
  }
  const size = described.kind === 'image' ? await imageSize(file) : null;
  if (described.kind === 'image' && size === null) {
    return 'Isi berkas tidak dapat dibaca sebagai gambar.';
  }
  const problems = mediaViolations(
    { kind: described.kind, format: described.format, bytes: file.size, ...(size ?? {}) },
    { videoEnabled },
  );
  return problems.length === 0 ? null : problems.join(' ');
}

function send(
  url: string,
  body: FormData,
  signal: AbortSignal,
  onProgress: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    const abort = () => {
      request.abort();
    };
    signal.addEventListener('abort', abort, { once: true });
    request.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    });
    request.addEventListener('loadend', () => {
      signal.removeEventListener('abort', abort);
      if (request.status >= 200 && request.status < 300) resolve();
      else if (signal.aborted) reject(new UploadError('Unggahan dibatalkan.'));
      else if (request.status === 0) {
        reject(new UploadError('Koneksi terputus saat mengunggah. Coba lagi.'));
      } else {
        reject(new UploadError(`Penyimpanan media menolak berkas (kode ${request.status}).`));
      }
    });
    request.open('POST', url);
    request.send(body);
  });
}

export async function uploadFile(
  file: File,
  description: Description,
  options: {
    entity: MediaEntity;
    signal: AbortSignal;
    onProgress: (percent: number) => void;
    onPhase: (phase: UploadPhase) => void;
  },
): Promise<MediaDto> {
  const described = describeMime(file.type);
  if (described === undefined) throw new UploadError('Jenis berkas tidak diterima.');
  const intent = await callAction(() =>
    createUploadIntent({
      kind: described.kind,
      format: described.format,
      entity: options.entity,
      fileName: file.name.slice(-255),
      bytes: file.size,
    }),
  );
  if (!intent.ok) throw new UploadError(intent.error.message, intent.error);
  const { intentId, publicId, uploadUrl, params, apiKey, signature } = intent.data;
  const body = new FormData();
  for (const [key, value] of Object.entries(params)) body.append(key, value);
  body.append('api_key', apiKey);
  body.append('signature', signature);
  body.append('file', file);
  options.onPhase('uploading');
  await send(uploadUrl, body, options.signal, options.onProgress);
  options.onPhase('registering');
  const saved = await callAction(() =>
    registerMedia({
      intentId,
      publicId,
      altText: description.altText,
      isDecorative: description.isDecorative,
      caption: null,
      credit: null,
    }),
  );
  if (!saved.ok) {
    const details = Object.values(saved.error.fieldErrors ?? {}).flat();
    throw new UploadError([saved.error.message, ...details].join(' '), saved.error);
  }
  return saved.data;
}
