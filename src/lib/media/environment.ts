export type MediaEnvironment = 'production' | 'staging' | 'local';

export function mediaEnvironment(vercelEnv: string | undefined): MediaEnvironment {
  if (vercelEnv === 'production') return 'production';
  if (vercelEnv === 'preview') return 'staging';
  return 'local';
}
