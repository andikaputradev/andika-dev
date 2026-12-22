export const testimonialSources = ['chat_screenshot', 'form', 'video', 'email'] as const;
export const sourceLabels: Record<(typeof testimonialSources)[number], string> = {
  chat_screenshot: 'Tangkapan layar percakapan',
  form: 'Formulir',
  video: 'Video',
  email: 'Email',
};

export const consentStatuses = ['none', 'requested', 'granted', 'withdrawn'] as const;
export const consentLabels: Record<(typeof consentStatuses)[number], string> = {
  none: 'Belum diminta',
  requested: 'Sudah diminta',
  granted: 'Disetujui',
  withdrawn: 'Dicabut',
};

export const redactionChecklist = [
  'Nomor telepon dan alamat email tertutup',
  'Foto profil dan nama akun orang lain tertutup',
  'Alamat, nomor rekening, dan data identitas tertutup',
  'Pesan yang tidak terkait testimoni tertutup',
] as const;
