import type { NodePgQueryResultHKT } from 'drizzle-orm/node-postgres';
import type { PgDatabase } from 'drizzle-orm/pg-core';
import type * as schema from './schema';

export type DbExecutor = PgDatabase<NodePgQueryResultHKT, typeof schema>;

declare const writeAccess: unique symbol;

export type WriteTx = DbExecutor & { readonly [writeAccess]: true };
