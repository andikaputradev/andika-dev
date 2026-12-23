import { createEnv } from '@t3-oss/env-nextjs';
import { findEnvInvariantViolations, publicEnvShape, serverEnvShape } from './env.schema';

const skipValidation = process.env.SKIP_ENV_VALIDATION === '1';

export const env = createEnv({
  server: serverEnvShape,
  client: publicEnvShape,
  experimental__runtimeEnv: {
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  },
  skipValidation,
  emptyStringAsUndefined: true,
});

const runtimePublicCloudName: string = 'NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME';

if (!skipValidation) {
  const violations = findEnvInvariantViolations({
    ...env,
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env[runtimePublicCloudName],
  });
  if (violations.length > 0) {
    throw new Error(`Konfigurasi lingkungan tidak valid: ${violations.join('; ')}`);
  }
}
