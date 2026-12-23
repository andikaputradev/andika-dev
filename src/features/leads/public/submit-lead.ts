'use server';

import { randomUUID } from 'node:crypto';
import { headers } from 'next/headers';
import { after } from 'next/server';
import { getContainer } from '@/server/app-container';
import { clientIp } from '@/server/auth/request-context';
import { describeError } from '@/server/logging/describe-error';
import type { LeadFormState } from '../form-model';

function textFields(data: FormData): Record<string, string> {
  return Object.fromEntries(
    [...data].filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
  );
}

export async function submitLead(_state: LeadFormState, data: FormData): Promise<LeadFormState> {
  const { logger, services } = getContainer();
  const reference = randomUUID();
  const report = (error: unknown, message: string) => {
    logger.error({ reference, ...describeError(error) }, message);
  };
  try {
    const receipt = await services.leadIntake.submit(textFields(data), clientIp(await headers()));
    if (!receipt.ok) {
      const { reason, fieldErrors } = receipt;
      return { status: 'rejected', reference, reason, fieldErrors };
    }
    after(async () => {
      try {
        await services.leadOutbox.deliverDue();
      } catch (error) {
        report(error, 'Percobaan langsung notifikasi lead gagal');
      }
    });
    return { status: 'sent' };
  } catch (error) {
    report(error, 'Penyimpanan lead gagal');
    return { status: 'rejected', reference, reason: 'unavailable', fieldErrors: {} };
  }
}
