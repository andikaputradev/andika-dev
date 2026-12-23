export const PROJECT_COVER_SHAPE = '16x9' as const;

export const ownershipTypes = ['client', 'own', 'unknown'] as const;
export const ownershipLabels: Record<(typeof ownershipTypes)[number], string> = {
  client: 'Milik klien',
  own: 'Milik sendiri',
  unknown: 'Belum dipastikan',
};

export const publicationPermissions = ['none', 'owner_confirmed', 'client_written'] as const;
export const permissionLabels: Record<(typeof publicationPermissions)[number], string> = {
  none: 'Belum ada izin',
  owner_confirmed: 'Dikonfirmasi pemilik situs',
  client_written: 'Izin tertulis klien',
};
