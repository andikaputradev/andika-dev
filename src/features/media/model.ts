export const mediaSorts = ['newest', 'oldest', 'name', 'size'] as const;
export type MediaSort = (typeof mediaSorts)[number];

export interface MediaDto {
  id: string;
  publicId: string;
  cldVersion: number;
  kind: 'image' | 'video';
  format: string;
  bytes: number;
  width: number | null;
  height: number | null;
  displayName: string;
  altText: string | null;
  caption: string | null;
  credit: string | null;
  isDecorative: boolean;
  blurDataUrl: string | null;
  version: number;
  createdAt: string;
  deletedAt: string | null;
}
