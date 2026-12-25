import type { RichTextContext } from '@/features/content/render/rich-text';
import { presetHref, type ContactSettings } from './whatsapp';

export function richTextContext(settings: ContactSettings): RichTextContext {
  return { whatsappHref: (preset) => presetHref(settings, preset) };
}
