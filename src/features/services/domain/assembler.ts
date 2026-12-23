export const modules = [
  { id: 'halaman', label: 'Beberapa halaman' },
  { id: 'katalog', label: 'Katalog dan pesanan' },
  { id: 'pendaftaran', label: 'Pendaftaran siswa' },
] as const;

export type ModuleId = (typeof modules)[number]['id'];

export const defaultModules: readonly ModuleId[] = ['halaman'];

export const assemblerPackages = [
  'landing',
  'profil-usaha',
  'toko-katalog',
  'sekolah',
  'sistem-kustom',
] as const;

export type AssemblerPackage = (typeof assemblerPackages)[number];

export function matchPackage(installed: ReadonlySet<ModuleId>): AssemblerPackage {
  if (installed.has('katalog') && installed.has('pendaftaran')) return 'sistem-kustom';
  if (installed.has('pendaftaran')) return 'sekolah';
  if (installed.has('katalog')) return 'toko-katalog';
  return installed.has('halaman') ? 'profil-usaha' : 'landing';
}
