import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/server/db/schema/index.ts',
  out: './drizzle',
  casing: 'snake_case',
  strict: true,
  verbose: true,
  ...(process.env.DATABASE_URL_UNPOOLED
    ? { dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED } }
    : {}),
});
