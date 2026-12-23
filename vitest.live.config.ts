import { defineConfig } from 'vitest/config';
import base from './vitest.config';

export default defineConfig({
  resolve: base.resolve ?? {},
  test: {
    name: 'live',
    environment: 'node',
    include: ['tests/live/**/*.live.ts'],
    fileParallelism: false,
    testTimeout: 90_000,
    hookTimeout: 30_000,
  },
});
