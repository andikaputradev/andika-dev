'use client';

import Image from 'next/image';
import { publicCloudName } from '@/config/public-env';
import { loaderUrl } from '@/lib/media/delivery';
import { heightFor, type ImageShape } from '@/lib/media/transformations';

export interface ImageAsset {
  publicId: string;
  cldVersion: number;
  width: number | null;
  height: number | null;
  altText: string | null;
  isDecorative: boolean;
  blurDataUrl: string | null;
}

interface CloudinaryImageProps {
  asset: ImageAsset;
  shape?: ImageShape;
  sizes: string;
  alt?: string;
  className?: string;
  eager?: boolean;
}

const BASE_WIDTH = 1600;

export function CloudinaryImage({
  asset,
  shape = 'fit',
  sizes,
  alt,
  className,
  eager = false,
}: CloudinaryImageProps) {
  const natural = {
    width: asset.width ?? BASE_WIDTH,
    height: asset.height ?? heightFor('16x9', asset.width ?? BASE_WIDTH),
  };
  const size =
    shape === 'fit' ? natural : { width: BASE_WIDTH, height: heightFor(shape, BASE_WIDTH) };
  const text = alt ?? (asset.isDecorative ? '' : (asset.altText ?? ''));
  return (
    <Image
      src={asset.publicId}
      loader={({ width }) =>
        loaderUrl(
          publicCloudName,
          { publicId: asset.publicId, version: asset.cldVersion },
          shape,
          width,
        )
      }
      {...size}
      sizes={sizes}
      alt={text}
      {...(asset.blurDataUrl === null
        ? {}
        : { placeholder: 'blur' as const, blurDataURL: asset.blurDataUrl })}
      {...(eager ? { loading: 'eager' as const, fetchPriority: 'high' as const } : {})}
      {...(className === undefined ? {} : { className })}
    />
  );
}
