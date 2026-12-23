export const socialHosts = [
  'instagram.com',
  'tiktok.com',
  't.me',
  'facebook.com',
  'x.com',
  'linkedin.com',
  'github.com',
] as const;

export const businessSchemaTypes = ['Organization', 'ProfessionalService'] as const;
export type BusinessSchemaType = (typeof businessSchemaTypes)[number];

export const businessSchemaTypeLabels: Record<BusinessSchemaType, string> = {
  Organization: 'Organisasi (tanpa alamat)',
  ProfessionalService: 'Jasa profesional (dengan alamat)',
};
