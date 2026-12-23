import { getImageProps } from 'next/image';
import { preconnect } from 'react-dom';
import { publicCloudName } from '@/config/public-env';
import { DELIVERY_ORIGIN, loaderUrl } from '@/lib/media/delivery';
import { heightFor, type ImageShape } from '@/lib/media/transformations';
import { cn } from '@/lib/utils';

export interface ImageAsset {
  publicId: string;
  cldVersion: number;
  width: number | null;
  height: number | null;
  altText: string | null;
  isDecorative: boolean;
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
  const { props } = getImageProps({
    src: asset.publicId,
    loader: ({ width }) =>
      loaderUrl(
        publicCloudName,
        { publicId: asset.publicId, version: asset.cldVersion },
        shape,
        width,
      ),
    ...size,
    sizes,
    alt: text,
    className: cn('bg-slot', className),
    ...(eager ? { loading: 'eager' as const, fetchPriority: 'high' as const } : {}),
  });
  if (props.src.startsWith(DELIVERY_ORIGIN)) preconnect(DELIVERY_ORIGIN);
  // eslint-disable-next-line @next/next/no-img-element -- getImageProps tidak menambah JavaScript klien.
  return <img {...props} style={undefined} alt={text} />;
}
