import { CloudinaryImage, type ImageAsset } from '@/components/media/cloudinary-image';
import type { ImageNode } from '../rich-text/types';
import type { RichTextContext } from './rich-text';

export function imageRenderer(
  media: ReadonlyMap<string, ImageAsset>,
): NonNullable<RichTextContext['image']> {
  return function renderImage({ mediaId, alt }: ImageNode['attrs']) {
    const asset = media.get(mediaId);
    return asset === undefined ? null : (
      <CloudinaryImage
        asset={asset}
        alt={alt}
        sizes="(min-width: 48rem) 42rem, 100vw"
        className="h-auto max-w-full"
      />
    );
  };
}
