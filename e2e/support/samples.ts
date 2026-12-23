import { readFileSync } from 'node:fs';
import type { ContentEntity } from '../../src/lib/routes';

export type SampleIds = Record<ContentEntity | 'lead', string>;

export const sampleFile = 'e2e/.auth/contoh.json';

export function sampleIds(): SampleIds {
  return JSON.parse(readFileSync(sampleFile, 'utf8')) as SampleIds;
}
