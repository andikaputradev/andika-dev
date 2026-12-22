import Image from 'next/image';
import { publicCloudName } from '@/config/public-env';
import type { MediaDto } from '@/features/media/model';
import { deliveryUrl } from '@/lib/media/delivery';
import { THUMB_TRANSFORMATION } from '@/lib/media/transformations';
import { cn } from '@/lib/utils';

const THUMB_SIZE = 320;

export function MediaThumb({
  media,
  className,
}: Readonly<{ media: MediaDto; className?: string }>) {
  return (
    <span className={cn('block aspect-square overflow-hidden bg-slot', className)}>
      {media.kind === 'image' ? (
        <Image
          unoptimized
          src={deliveryUrl(
            publicCloudName,
            { publicId: media.publicId, version: media.cldVersion },
            THUMB_TRANSFORMATION,
          )}
          width={THUMB_SIZE}
          height={THUMB_SIZE}
          alt=""
          className="size-full object-contain"
        />
      ) : (
        <span className="grid size-full place-items-center text-sm">
          Video {media.format.toUpperCase()}
        </span>
      )}
    </span>
  );
}
