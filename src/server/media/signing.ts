import 'server-only';
import { v2 as cloudinary } from 'cloudinary';
import { z } from 'zod';
import type { SignedUpload, UploadRequest } from '@/server/ports/media-storage';

export interface MediaCredentials {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

const SIGNATURE_ALGORITHM = 'sha256';

const signedSchema = z.object({ signature: z.string().regex(/^[0-9a-f]{64}$/) });

export function signParams(
  params: Record<string, string>,
  { apiKey, apiSecret }: Pick<MediaCredentials, 'apiKey' | 'apiSecret'>,
): string {
  const signed = cloudinary.utils.sign_request(params, {
    api_key: apiKey,
    api_secret: apiSecret,
    signature_algorithm: SIGNATURE_ALGORITHM,
  });
  return signedSchema.parse(signed).signature;
}

export function buildSignedUpload(
  request: UploadRequest,
  credentials: MediaCredentials,
  uploadUrl: string,
  now: Date,
): SignedUpload {
  const params: Record<string, string> = {
    allowed_formats: request.allowedFormats.join(','),
    asset_folder: request.assetFolder,
    display_name: request.displayName,
    overwrite: 'false',
    public_id: request.publicId,
    timestamp: String(Math.floor(now.getTime() / 1000)),
    type: 'upload',
  };
  return {
    cloudName: credentials.cloudName,
    apiKey: credentials.apiKey,
    uploadUrl,
    params,
    signature: signParams(params, credentials),
  };
}
