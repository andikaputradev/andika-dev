import { entityInfo } from '@/features/content/entities';
import { fieldLabel } from '@/features/content/labels';
import { contentEntities } from '@/lib/routes';

const actionLabels: Readonly<Record<string, string>> = {
  'content.create': 'Membuat konten',
  'content.update': 'Mengubah konten',
  'content.publish': 'Menerbitkan',
  'content.schedule': 'Menjadwalkan',
  'content.withdraw': 'Menarik ke draf',
  'content.trash': 'Memindahkan ke sampah',
  'content.restore': 'Memulihkan dari sampah',
  'content.restore_revision': 'Memulihkan versi lama',
  'content.purge': 'Menghapus permanen',
  'content.reorder': 'Mengatur urutan',
  'content.publish_due': 'Menerbitkan sesuai jadwal',
  'content.links_rewritten': 'Memperbarui tautan internal',
  'category.create': 'Membuat kategori',
  'category.update': 'Mengubah kategori',
  'category.delete': 'Menghapus kategori',
  'tag.create': 'Membuat tag',
  'tag.update': 'Mengubah tag',
  'tag.delete': 'Menghapus tag',
  'media.intent_issued': 'Meminta izin unggah',
  'media.intent_failed': 'Unggahan ditolak',
  'media.intent_orphaned': 'Unggahan menjadi yatim',
  'media.register': 'Mendaftarkan media',
  'media.update': 'Mengubah detail media',
  'media.trash': 'Memindahkan media ke sampah',
  'media.restore': 'Memulihkan media',
  'media.purge': 'Menghapus permanen media',
  'media.purge_failed': 'Gagal menghapus permanen media',
  'media.purge_skipped': 'Melewati penghapusan media terpakai',
  'media.prune_intents': 'Membersihkan unggahan yatim',
  'redirect.create': 'Membuat redirect',
  'redirect.update': 'Mengubah redirect',
  'redirect.delete': 'Menghapus redirect',
  'redirect.import': 'Mengimpor redirect',
  'redirect.slug_change': 'Redirect dari ganti slug',
  'lead.status': 'Mengubah status lead',
  'lead.note': 'Menambah catatan lead',
  'lead.delete': 'Menghapus lead',
  'lead.export': 'Mengekspor leads',
  'lead.retention': 'Menghapus leads kedaluwarsa',
  'lead.create': 'Menerima lead dari formulir',
  'lead.notify_retry': 'Mengulang notifikasi lead',
  'lead.ip_cleared': 'Menghapus digest jaringan lead',
  'setting.update': 'Mengubah pengaturan',
  'job.manual_run': 'Menjalankan job manual',
  'auth.sign_in': 'Masuk',
  'auth.sign_in_password': 'Kata sandi diterima',
  'auth.sign_in_failed': 'Gagal masuk',
  'auth.sign_in_backup_code': 'Masuk dengan kode pemulihan',
  'auth.totp_failed': 'Kode autentikator salah',
  'auth.backup_code_failed': 'Kode pemulihan salah',
  'auth.password_changed': 'Mengganti kata sandi',
  'auth.backup_codes_regenerated': 'Membuat ulang kode pemulihan',
  'auth.other_sessions_revoked': 'Mengeluarkan sesi lain',
  'auth.owner_created': 'Membuat akun pemilik',
  'auth.owner_reset': 'Mengatur ulang akun pemilik',
  'auth.totp_enabled': 'Mengaktifkan autentikator',
};

const entityLabels: Readonly<Record<string, string>> = {
  ...Object.fromEntries(contentEntities.map((entity) => [entity, entityInfo[entity].label])),
  category: 'Kategori',
  tag: 'Tag',
  media: 'Media',
  redirect: 'Redirect',
  lead: 'Lead',
  setting: 'Pengaturan',
  auth: 'Keamanan akun',
  job: 'Job terjadwal',
};

export function auditActionLabel(action: string): string {
  return actionLabels[action] ?? action;
}

export function auditEntityLabel(entity: string): string {
  return entityLabels[entity] ?? entity;
}

const factLabels: Readonly<Record<string, string>> = {
  version: 'Versi',
  from: 'Dari',
  to: 'Menjadi',
  rows: 'Jumlah baris',
  columns: 'Kolom',
  deleted: 'Jumlah dihapus',
  removed: 'Jumlah dihapus',
  destroyed: 'Aset dihapus',
  failed: 'Jumlah gagal',
  inserted: 'Jumlah dibuat',
  skipped: 'Jumlah dilewati',
  moved: 'Jumlah dipindah',
  published: 'Jumlah diterbitkan',
  scheduledFor: 'Jadwal',
  publicId: 'Aset',
  reasons: 'Alasan',
  bytes: 'Ukuran dalam byte',
  format: 'Format',
  kind: 'Jenis',
  storage: 'Hasil di penyimpanan',
  fromPath: 'Path asal',
  toPath: 'Tujuan',
  statusCode: 'Kode',
  flattened: 'Rantai diratakan',
  status: 'Status',
  restoredFromVersion: 'Dipulihkan dari versi',
  packagePrices: 'Perubahan harga paket',
  packagesAdded: 'Paket ditambah',
  packagesRemoved: 'Paket dihapus',
};

export function auditFieldLabel(field: string): string {
  return factLabels[field] ?? fieldLabel(field);
}

export interface AuditChange {
  field: string;
  from: unknown;
  to: unknown;
  redacted: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readChange(field: string, value: unknown): AuditChange | undefined {
  return isRecord(value) && 'from' in value && 'to' in value
    ? { field, from: value['from'], to: value['to'], redacted: false }
    : undefined;
}

export function readAuditMetadata(metadata: unknown): {
  changes: AuditChange[];
  facts: { name: string; value: unknown }[];
} {
  if (!isRecord(metadata)) return { changes: [], facts: [] };
  const { diff, ...rest } = metadata;
  const changes = isRecord(diff)
    ? Object.entries(diff).map(
        ([field, change]) =>
          readChange(field, change) ?? { field, from: null, to: null, redacted: true },
      )
    : [];
  const facts: { name: string; value: unknown }[] = [];
  for (const [name, value] of Object.entries(rest)) {
    const change = readChange(name, value);
    if (change === undefined) facts.push({ name, value });
    else changes.push(change);
  }
  return { changes, facts };
}
