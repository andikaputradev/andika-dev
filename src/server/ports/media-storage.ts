import type { MediaKind } from '@/lib/media/limits';

export interface UploadRequest {
  publicId: string;
  kind: MediaKind;
  displayName: string;
  assetFolder: string;
  allowedFormats: readonly string[];
}

export interface SignedUpload {
  cloudName: string;
  apiKey: string;
  uploadUrl: string;
  params: Record<string, string>;
  signature: string;
}

export interface StoredResource {
  publicId: string;
  assetId: string | null;
  resourceType: string;
  deliveryType: string;
  version: number;
  format: string;
  bytes: number;
  width: number | null;
  height: number | null;
  durationSeconds: number | null;
  etag: string | null;
  createdAt: Date;
}

export interface ResourcePage {
  resources: StoredResource[];
  nextCursor: string | null;
}

export interface UsageReport {
  plan: string;
  usedPercent: number | null;
  credits: { used: number; limit: number | null } | null;
  storageBytes: number | null;
  bandwidthBytes: number | null;
  transformations: number | null;
}

export interface SyncReport {
  synced: string[];
  pending: string[];
}

export interface MediaStorage {
  readonly driver: 'cloudinary' | 'fake';
  signUpload: (request: UploadRequest) => SignedUpload;
  getResource: (publicId: string, kind: MediaKind) => Promise<StoredResource | undefined>;
  destroy: (publicId: string, kind: MediaKind) => Promise<'deleted' | 'missing'>;
  listByPrefix: (prefix: string, kind: MediaKind, cursor: string | null) => Promise<ResourcePage>;
  usage: () => Promise<UsageReport>;
  fetchBlur: (publicId: string, version: number) => Promise<string | null>;
  syncTransformations: () => Promise<SyncReport>;
}
