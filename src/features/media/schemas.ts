import { z } from 'zod';
import { ALT_MAX } from '@/lib/media/limits';
import { mediaEntities } from '@/lib/media/public-id';
import { optionalText } from '@/lib/validation';

export const uploadIntentSchema = z.object({
  kind: z.enum(['image', 'video']),
  entity: z.enum(mediaEntities),
  fileName: z.string().min(1).max(255),
  bytes: z.number().int().positive(),
  format: z.string().min(2).max(5),
});
export type UploadIntentInput = z.output<typeof uploadIntentSchema>;

const descriptionShape = {
  altText: optionalText(ALT_MAX),
  isDecorative: z.boolean(),
  caption: optionalText(300),
  credit: optionalText(160),
};

function requireAlt(
  value: { altText: string | null; isDecorative: boolean },
  ctx: z.RefinementCtx,
): void {
  if (!value.isDecorative && value.altText === null) {
    ctx.addIssue({
      code: 'custom',
      path: ['altText'],
      message: 'jelaskan isi gambar, atau tandai dekoratif',
    });
  }
}

export const registerMediaSchema = z
  .object({ intentId: z.uuid(), publicId: z.string().min(1).max(255), ...descriptionShape })
  .superRefine(requireAlt);
export type RegisterMediaInput = z.output<typeof registerMediaSchema>;

export const updateMediaSchema = z
  .object({
    id: z.uuid(),
    version: z.number().int().positive(),
    displayName: z.string().trim().min(1, 'wajib diisi').max(120),
    ...descriptionShape,
  })
  .superRefine(requireAlt);
export type UpdateMediaInput = z.output<typeof updateMediaSchema>;
