import { readFileSync } from 'node:fs';
import { generateSync } from 'otplib';

export const owner = {
  name: 'Pemilik Uji',
  email: 'pemilik.uji@example.com',
  password: 'kata-sandi-khusus-uji-lokal',
} as const;

export const authFiles = {
  state: 'e2e/.auth/pemilik.json',
  secret: 'e2e/.auth/totp.json',
} as const;

export function totpCode(secret: string): string {
  return generateSync({ secret });
}

export function savedTotpSecret(): string {
  const saved = JSON.parse(readFileSync(authFiles.secret, 'utf8')) as { secret: string };
  return saved.secret;
}
