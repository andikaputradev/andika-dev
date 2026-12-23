export const aspectRatios = {
  '16x9': { width: 16, height: 9 },
  '4x3': { width: 4, height: 3 },
  '1x1': { width: 1, height: 1 },
  '3x4': { width: 3, height: 4 },
  '191x100': { width: 1.91, height: 1 },
} as const;

export type AspectRatio = keyof typeof aspectRatios;
export type ImageShape = AspectRatio | 'fit';

export const deliveryWidths = [320, 640, 828, 1080, 1600] as const;
export type DeliveryWidth = (typeof deliveryWidths)[number];

export const BLUR_TRANSFORMATION = 'site_blur';
export const THUMB_TRANSFORMATION = 'site_thumb_admin';
export const FORMAT_SUFFIX = 'f_auto';

export type TransformationName =
  `site_${ImageShape}_${DeliveryWidth}` | typeof BLUR_TRANSFORMATION | typeof THUMB_TRANSFORMATION;

export interface NamedTransformation {
  name: TransformationName;
  definition: string;
}

export function transformationName(shape: ImageShape, width: DeliveryWidth): TransformationName {
  return `site_${shape}_${width}`;
}

export function heightFor(ratio: AspectRatio, width: number): number {
  const { width: w, height: h } = aspectRatios[ratio];
  return Math.round((width * h) / w);
}

function ratioParameter(ratio: AspectRatio): string {
  const { width, height } = aspectRatios[ratio];
  return ratio === '191x100' ? '1.91' : `${width}:${height}`;
}

export const namedTransformations: readonly NamedTransformation[] = [
  ...(Object.keys(aspectRatios) as AspectRatio[]).flatMap((ratio) =>
    deliveryWidths.map((width) => ({
      name: transformationName(ratio, width),
      definition: `ar_${ratioParameter(ratio)},c_fill,g_auto,w_${width}/q_auto`,
    })),
  ),
  ...deliveryWidths.map((width) => ({
    name: transformationName('fit', width),
    definition: `c_limit,w_${width}/q_auto`,
  })),
  { name: BLUR_TRANSFORMATION, definition: 'c_limit,w_24/e_blur:400/q_auto:low' },
  { name: THUMB_TRANSFORMATION, definition: 'c_fill,g_auto,h_240,w_320/q_auto' },
];
