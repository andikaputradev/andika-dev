export const leadStatuses = ['new', 'contacted', 'quoted', 'won', 'lost', 'spam'] as const;
export type LeadStatus = (typeof leadStatuses)[number];

export const leadStatusLabels: Record<LeadStatus, string> = {
  new: 'Baru',
  contacted: 'Dihubungi',
  quoted: 'Ditawari',
  won: 'Menang',
  lost: 'Kalah',
  spam: 'Spam',
};

export const leadTransitions: Record<LeadStatus, readonly LeadStatus[]> = {
  new: ['contacted', 'lost', 'spam'],
  contacted: ['quoted', 'won', 'lost', 'spam'],
  quoted: ['won', 'lost', 'contacted'],
  won: ['contacted'],
  lost: ['contacted'],
  spam: ['new'],
};

export function canMoveLead(from: LeadStatus, to: LeadStatus): boolean {
  return leadTransitions[from].includes(to);
}

export const deliveryChannelLabels = { email: 'Email', telegram: 'Telegram' } as const;

export const deliveryStatusLabels = {
  pending: 'Menunggu',
  sent: 'Terkirim',
  failed: 'Gagal',
} as const;

export const leadExportColumns = [
  'createdAt',
  'status',
  'name',
  'whatsapp',
  'email',
  'serviceCategory',
  'packageSlug',
  'budgetRange',
  'message',
  'utmSource',
  'utmMedium',
  'utmCampaign',
] as const;
export type LeadExportColumn = (typeof leadExportColumns)[number];

export const leadColumnLabels: Record<LeadExportColumn, string> = {
  createdAt: 'Tanggal masuk',
  status: 'Status',
  name: 'Nama',
  whatsapp: 'WhatsApp',
  email: 'Email',
  serviceCategory: 'Layanan',
  packageSlug: 'Paket',
  budgetRange: 'Anggaran',
  message: 'Pesan',
  utmSource: 'UTM source',
  utmMedium: 'UTM medium',
  utmCampaign: 'UTM campaign',
};

export function normalizeWhatsApp(input: string): string | null {
  const digits = input.replace(/[\s().-]/g, '').replace(/^\+/, '');
  const local = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  const normalized = local.startsWith('8') ? `62${local}` : local;
  return /^62[0-9]{8,13}$/.test(normalized) ? normalized : null;
}

export function replyLink(whatsapp: string, message: string): string | null {
  const number = normalizeWhatsApp(whatsapp);
  return number === null ? null : `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
