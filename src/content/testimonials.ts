import type { TestimonialDto } from '@/features/content/dto';

export const testimonialsCopy = {
  title: 'Kata mereka yang pernah bekerja sama',
  intro:
    'Kutipan ditampilkan apa adanya dengan persetujuan tertulis pemberinya. Bukti aslinya kami simpan.',
  seo: {
    title: 'Testimoni Klien Andika Putra Dev',
    description:
      'Kutipan dari klien yang menyetujui penayangannya, lengkap dengan bentuk sumbernya. Ditampilkan apa adanya, tanpa penilaian bintang.',
  },
  closing: {
    title: 'Ingin melihat contoh yang mirip kebutuhan Anda?',
    detail: 'Sebutkan bidang usahanya, lalu kami kirim contoh yang boleh dibagikan.',
  },
} as const;

export const sourceNotes: Record<TestimonialDto['sourceKind'], string> = {
  chat_screenshot: 'Disampaikan lewat percakapan',
  form: 'Diisi lewat formulir',
  video: 'Disampaikan lewat video',
  email: 'Dikirim lewat email',
};
