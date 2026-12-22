import { z } from 'zod';
import { text } from '@/lib/validation';
import { leadExportColumns, leadStatuses } from './model';

export const leadFilterSchema = z.object({
  q: z.string().max(100),
  status: z.enum(leadStatuses).nullable(),
  from: z.iso.date().nullable(),
  until: z.iso.date().nullable(),
  utm: z.string().max(100),
});
export type LeadFilterInput = z.output<typeof leadFilterSchema>;

export const leadStatusSchema = z.object({
  id: z.uuid(),
  from: z.enum(leadStatuses),
  to: z.enum(leadStatuses),
});

export const leadNoteSchema = z.object({ id: z.uuid(), note: text(1, 2000) });

export const leadExportSchema = z.object({
  filter: leadFilterSchema,
  columns: z.array(z.enum(leadExportColumns)).min(1, 'pilih minimal satu kolom'),
});
export type LeadExportInput = z.output<typeof leadExportSchema>;
