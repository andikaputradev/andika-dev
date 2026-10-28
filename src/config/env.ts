import { createEnv } from '@t3-oss/env-nextjs';
import { findEnvInvariantViolations, serverEnvShape } from './env.schema';

const skipValidation = process.env.SKIP_ENV_VALIDATION === '1';

export const env = createEnv({
  server: serverEnvShape,
  client: {},
  experimental__runtimeEnv: {},
  skipValidation,
  emptyStringAsUndefined: true,
});

if (!skipValidation) {
  const violations = findEnvInvariantViolations(env);
  if (violations.length > 0) {
    throw new Error(`Konfigurasi lingkungan tidak valid: ${violations.join('; ')}`);
  }
}
