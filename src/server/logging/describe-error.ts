import 'server-only';
import { getPgErrorCode } from '@/server/db/pg-errors';

export interface ErrorDescription {
  galat: string;
  sqlState: string | undefined;
}

export function describeError(error: unknown): ErrorDescription {
  return {
    galat: error instanceof Error ? error.name : typeof error,
    sqlState: getPgErrorCode(error),
  };
}
