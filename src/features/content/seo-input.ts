import { z } from 'zod';
import { optionalHttpsUrl, optionalId, optionalText } from '@/lib/validation';

export const seoShape = {
  seoTitle: optionalText(120),
  seoDescription: optionalText(320),
  canonicalUrl: optionalHttpsUrl,
  noindex: z.boolean(),
  ogMediaId: optionalId,
};

export interface SeoValues {
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  noindex: boolean;
  ogMediaId: string | null;
}

export const emptySeo: SeoValues = {
  seoTitle: null,
  seoDescription: null,
  canonicalUrl: null,
  noindex: false,
  ogMediaId: null,
};
