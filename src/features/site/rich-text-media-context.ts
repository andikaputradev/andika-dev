import type { ImageAsset } from '@/components/media/cloudinary-image';
import type { RichTextContext } from '@/features/content/render/rich-text';
import { imageRenderer } from '@/features/content/render/rich-text-image';
import { richTextContext } from './rich-text-context';
import type { ContactSettings } from './whatsapp';

export function richTextMediaContext(
  settings: ContactSettings,
  media: Record<string, ImageAsset>,
): RichTextContext {
  return { ...richTextContext(settings), image: imageRenderer(new Map(Object.entries(media))) };
}
