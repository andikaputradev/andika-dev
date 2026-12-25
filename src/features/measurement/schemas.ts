import { z } from 'zod';
import { SLUG_MAX, SLUG_PATTERN } from '@/lib/slug';
import { devices, eventNames, vitalMetrics } from './model';

const MAX_DURATION_MS = 600_000;

const path = z.string().max(200).startsWith('/');

export const eventSchema = z.strictObject({
  event: z.enum(eventNames),
  path,
  service: z.string().max(SLUG_MAX).regex(SLUG_PATTERN).nullable(),
  source: z.string().max(64).nullable(),
  device: z.enum(devices),
});

export const vitalsSchema = z.strictObject({
  path,
  samples: z
    .array(
      z.strictObject({
        metric: z.enum(vitalMetrics),
        value: z.number().min(0).max(MAX_DURATION_MS),
      }),
    )
    .min(1)
    .max(vitalMetrics.length)
    .refine((samples) => new Set(samples.map(({ metric }) => metric)).size === samples.length),
});
