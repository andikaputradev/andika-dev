import { z } from 'zod';
import { serverEnvShape } from '../../src/config/env.schema';

const mediaEnv = z.object({
  CLOUDINARY_CLOUD_NAME: serverEnvShape.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: serverEnvShape.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: serverEnvShape.CLOUDINARY_API_SECRET,
  CLOUDINARY_ROOT_FOLDER: serverEnvShape.CLOUDINARY_ROOT_FOLDER,
});

export interface MediaScriptConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  root: string;
}

export function readMediaEnv(source: NodeJS.ProcessEnv): MediaScriptConfig {
  const parsed = mediaEnv.safeParse(source);
  if (!parsed.success) {
    const names = [...new Set(parsed.error.issues.map((issue) => issue.path.join('.')))];
    throw new Error(`Variabel belum benar: ${names.join(', ')}`);
  }
  return {
    cloudName: parsed.data.CLOUDINARY_CLOUD_NAME,
    apiKey: parsed.data.CLOUDINARY_API_KEY,
    apiSecret: parsed.data.CLOUDINARY_API_SECRET,
    root: parsed.data.CLOUDINARY_ROOT_FOLDER,
  };
}
