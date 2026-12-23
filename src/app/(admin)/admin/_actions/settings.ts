'use server';

import { z } from 'zod';
import { settingKeys } from '@/features/settings/registry';
import { defineAction } from '@/server/actions/define-action';
import { jobNames } from '@/server/services/job-service';

const key = z.enum(settingKeys);
const version = z.number().int().nonnegative();

export const saveSetting = defineAction({
  name: 'settings.save',
  audit: 'mutation',
  input: z.object({ key, version, value: z.unknown() }),
  handler: ({ input, actor, container }) => container.services.settings.save(actor, input),
});

export const restoreSetting = defineAction({
  name: 'settings.restore',
  audit: 'mutation',
  input: z.object({ key, version, revisionId: z.uuid() }),
  handler: ({ input, actor, container }) => container.services.settings.restore(actor, input),
});

export const runJobNow = defineAction({
  name: 'jobs.run',
  audit: 'mutation',
  rateLimit: [{ limit: 12, windowSeconds: 3600 }],
  input: z.object({ job: z.enum(jobNames) }),
  handler: ({ input, actor, container }) => container.services.jobs.runManually(actor, input.job),
});
