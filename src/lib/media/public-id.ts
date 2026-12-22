import { slugify } from '@/lib/slug';
import type { MediaEnvironment } from './environment';

export interface MediaNamespace {
  root: string;
  env: MediaEnvironment;
}

export const mediaEntities = [
  'layanan',
  'produk',
  'portofolio',
  'artikel',
  'testimoni',
  'situs',
  'umum',
] as const;

export type MediaEntity = (typeof mediaEntities)[number];

const SEGMENT = /^[A-Za-z0-9_-]+$/;
const MAX_STEM = 60;

export function namespacePrefix({ root, env }: MediaNamespace): string {
  return `${root}/${env}/`;
}

export function buildPublicId(
  namespace: MediaNamespace,
  entity: MediaEntity,
  fileName: string,
  suffix: string,
): string {
  const stem = slugify(stripExtension(fileName)).slice(0, MAX_STEM).replace(/-+$/, '') || 'media';
  return `${namespacePrefix(namespace)}${entity}/${stem}-${suffix}`;
}

export function isPublicIdInEnv(publicId: string, namespace: MediaNamespace): boolean {
  const prefix = namespacePrefix(namespace);
  if (!publicId.startsWith(prefix)) return false;
  const rest = publicId.slice(prefix.length).split('/');
  return rest.length >= 2 && rest.every((segment) => SEGMENT.test(segment));
}

export class ForeignMediaError extends Error {
  constructor() {
    super('Aset media berada di luar lingkungan aktif');
    this.name = 'ForeignMediaError';
  }
}

export function assertPublicIdInEnv(publicId: string, namespace: MediaNamespace): void {
  if (!isPublicIdInEnv(publicId, namespace)) {
    throw new ForeignMediaError();
  }
}

export function stripExtension(fileName: string): string {
  return fileName.replace(/\.[A-Za-z0-9]{1,5}$/, '');
}

export function cleanDisplayName(fileName: string): string {
  const cleaned = stripExtension(fileName)
    .normalize('NFKC')
    .replace(/[\p{C}<>"'&/\\]+/gu, ' ')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
  return cleaned === '' ? 'Media tanpa nama' : cleaned;
}
