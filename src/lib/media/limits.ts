export const imageFormats = ['jpg', 'jpeg', 'png', 'webp', 'avif'] as const;
export const videoFormats = ['mp4', 'webm'] as const;

export type MediaKind = 'image' | 'video';

export const mediaLimits = {
  image: { maxBytes: 10_000_000, maxSide: 6000, maxPixels: 25_000_000 },
  video: { maxBytes: 50_000_000 },
} as const;

export const ALT_RECOMMENDED = 125;
export const ALT_MAX = 300;
export const PARALLEL_UPLOADS = 3;

const mimeToFormat: Record<string, { kind: MediaKind; format: string }> = {
  'image/jpeg': { kind: 'image', format: 'jpg' },
  'image/png': { kind: 'image', format: 'png' },
  'image/webp': { kind: 'image', format: 'webp' },
  'image/avif': { kind: 'image', format: 'avif' },
  'video/mp4': { kind: 'video', format: 'mp4' },
  'video/webm': { kind: 'video', format: 'webm' },
};

export function describeMime(mime: string): { kind: MediaKind; format: string } | undefined {
  return Object.hasOwn(mimeToFormat, mime) ? mimeToFormat[mime] : undefined;
}

export function allowedFormats(kind: MediaKind): readonly string[] {
  return kind === 'image' ? imageFormats : videoFormats;
}

export function acceptAttribute(videoEnabled: boolean): string {
  const image = 'image/jpeg,image/png,image/webp,image/avif';
  return videoEnabled ? `${image},video/mp4,video/webm` : image;
}

export interface MediaFacts {
  kind: MediaKind;
  format: string;
  bytes: number;
  width?: number | null | undefined;
  height?: number | null | undefined;
}

export function mediaViolations(facts: MediaFacts, options: { videoEnabled: boolean }): string[] {
  const violations: string[] = [];
  if (facts.kind === 'video' && !options.videoEnabled) {
    violations.push('Unggahan video belum diaktifkan.');
  }
  if (!allowedFormats(facts.kind).includes(facts.format.toLowerCase())) {
    violations.push('Format tidak didukung. Pakai JPG, PNG, WebP, atau AVIF.');
  }
  const limit = mediaLimits[facts.kind];
  if (facts.bytes <= 0) {
    violations.push('Berkas kosong.');
  }
  if (facts.bytes > limit.maxBytes) {
    violations.push(`Ukuran melebihi ${limit.maxBytes / 1_000_000} MB.`);
  }
  if (facts.kind === 'image') {
    const width = facts.width ?? 0;
    const height = facts.height ?? 0;
    if (width < 1 || height < 1) {
      violations.push('Dimensi gambar tidak terbaca.');
    } else {
      if (width > mediaLimits.image.maxSide || height > mediaLimits.image.maxSide) {
        violations.push(`Sisi gambar melebihi ${mediaLimits.image.maxSide} piksel.`);
      }
      if (width * height > mediaLimits.image.maxPixels) {
        violations.push('Gambar melebihi 25 juta piksel.');
      }
    }
  }
  return violations;
}
