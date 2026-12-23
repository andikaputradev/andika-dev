import type { BlockNode, RichTextDoc } from '@/features/content/rich-text/types';

interface Section {
  title: string;
  text?: string;
  items?: readonly string[];
}

interface ServiceContent {
  headline: string;
  seoTitle: string;
  seoDescription: string;
  body: RichTextDoc;
  faqs: { slug: string; question: string; answer: string }[];
}

const paragraph = (text: string): BlockNode => ({
  type: 'paragraph',
  content: [{ type: 'text', text }],
});

function page(intro: string, sections: readonly Section[]): RichTextDoc {
  const blocks = sections.flatMap<BlockNode>(({ title, text, items }) => [
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: title }] },
    ...(text === undefined ? [] : [paragraph(text)]),
    ...(items === undefined
      ? []
      : [
          {
            type: 'bulletList' as const,
            content: items.map((item) => ({
              type: 'listItem' as const,
              content: [paragraph(item)],
            })),
          },
        ]),
  ]);
  return { type: 'doc', content: [paragraph(intro), ...blocks] };
}

export const serviceContent: Readonly<Record<string, ServiceContent>> = {
  'pembuatan-website': {
    headline: 'Jasa Pembuatan Website untuk Usaha, Sekolah, dan Bisnis Kecil',
    seoTitle: 'Jasa Pembuatan Website Usaha dan Sekolah | Andika Putra Dev',
    seoDescription:
      'Pembuatan landing page, profil usaha, website sekolah, dan toko. Kisaran biaya terlihat jelas, domain atas nama Anda, garansi perbaikan 30 hari.',
    body: page(
      'Anda melihat kisaran biaya di halaman ini, lalu mengonfirmasi harga tertulis lewat WhatsApp.',
      [
        {
          title: 'Untuk siapa',
          items: [
            'Pemilik usaha yang ingin mudah ditemukan.',
            'Sekolah yang ingin menerima pendaftaran daring.',
            'Perusahaan kecil yang butuh sistem.',
          ],
        },
        {
          title: 'Masalah yang diselesaikan',
          text: 'Usaha belum mudah ditemukan, pendaftaran masih manual, atau tampilan yang ada belum meyakinkan calon pelanggan.',
        },
        {
          title: 'Yang Anda dapatkan',
          items: [
            'Tampilan yang nyaman di HP.',
            'Tombol pesan WhatsApp.',
            'Domain dan hosting atas nama Anda, lengkap dengan SSL.',
            'Serah terima akun dan berkas.',
            'Panduan singkat penggunaan.',
          ],
        },
        {
          title: 'Yang tidak termasuk',
          items: [
            'Biaya domain dan hosting.',
            'Foto produk dan penulisan naskah panjang.',
            'Iklan berbayar.',
            'Jaminan peringkat Google.',
          ],
        },
        {
          title: 'Revisi dan garansi',
          text: 'Paket Landing memuat dua putaran revisi, paket lain tiga putaran. Satu putaran berarti satu daftar perubahan pada hal yang sudah disepakati. Cacat pada lingkup yang disepakati diperbaiki tanpa biaya selama 30 hari sejak serah terima.',
        },
        {
          title: 'Yang perlu Anda siapkan',
          text: 'Teks dan gambar untuk isi website. Bila isi terlambat dikirim, jadwal ikut bergeser.',
        },
      ],
    ),
    faqs: [
      {
        slug: 'website-landing-atau-profil',
        question: 'Apa beda landing page dan profil usaha?',
        answer: 'Landing page satu halaman untuk satu tujuan; profil usaha beberapa halaman.',
      },
      {
        slug: 'website-ubah-isi-sendiri',
        question: 'Apakah saya bisa mengubah isi website sendiri?',
        answer: 'Bisa pada paket dengan panel admin.',
      },
      {
        slug: 'website-mudah-ditemukan',
        question: 'Apakah website ini mudah ditemukan di Google?',
        answer: 'Kami menyiapkan dasar yang rapi; peringkat tidak dijanjikan.',
      },
    ],
  },
  'pembuatan-aplikasi-android': {
    headline: 'Jasa Pembuatan Aplikasi Android untuk Bisnis dan Sekolah',
    seoTitle: 'Jasa Pembuatan Aplikasi Android | Andika Putra Dev',
    seoDescription:
      'Aplikasi Android untuk bisnis, sekolah, dan media pembelajaran, atau ubah website Anda menjadi aplikasi. Rincian termasuk dan tidak termasuk tertulis jelas.',
    body: page('Setiap paket menyebut apa yang termasuk dan apa yang tidak.', [
      {
        title: 'Untuk siapa',
        items: [
          'Usaha yang ingin punya aplikasi sendiri.',
          'Sekolah, guru, dan dosen.',
          'Pemilik website yang ingin versi aplikasinya.',
        ],
      },
      {
        title: 'Yang Anda dapatkan',
        items: [
          'Aplikasi yang berjalan di Android kelas menengah.',
          'Berkas rilis yang siap diunggah.',
          'Panduan singkat penggunaan.',
        ],
      },
      {
        title: 'Yang tidak termasuk',
        items: [
          'Akun pengembang Anda.',
          'Biaya iklan.',
          'Versi iPhone.',
          'Jaminan lolos tinjauan Google.',
        ],
      },
      {
        title: 'Syarat mengubah website menjadi aplikasi',
        text: 'Anda memiliki situs itu beserta haknya, dan aplikasinya memberi fungsi yang lebih dari sekadar membuka situs.',
      },
      {
        title: 'Revisi dan garansi',
        text: 'Setiap paket memuat tiga putaran revisi. Cacat pada lingkup yang disepakati diperbaiki tanpa biaya selama 30 hari sejak serah terima.',
      },
    ]),
    faqs: [
      {
        slug: 'aplikasi-dari-website',
        question: 'Apakah website saya bisa dijadikan aplikasi?',
        answer:
          'Bisa bila Anda memiliki situs dan haknya, serta aplikasinya memberi fungsi yang layak.',
      },
      {
        slug: 'aplikasi-wajib-play-store',
        question: 'Apakah aplikasi harus ada di Play Store?',
        answer: 'Tidak wajib, tetapi lewat Play Store pemasangan lebih mudah bagi pengguna.',
      },
      {
        slug: 'aplikasi-keamanan-data',
        question: 'Apakah data pengguna aman?',
        answer: 'Kami menerapkan praktik keamanan dasar dan menjelaskan batasnya tertulis.',
      },
    ],
  },
  'upload-play-store': {
    headline: 'Jasa Upload Aplikasi ke Play Store',
    seoTitle: 'Jasa Upload Aplikasi ke Play Store | Andika Putra Dev',
    seoDescription:
      'Kami mengirim dan mengajukan aplikasi Anda ke Google Play lewat Play Console. Paket Basic sampai Premium. Lama tinjauan ditentukan Google.',
    body: page(
      'Kami mengisi data toko, mengirim berkas, dan menangani penolakan sesuai paket. Lama tinjauan ditentukan Google dan tidak dijanjikan.',
      [
        {
          title: 'Untuk siapa',
          text: 'Pemilik aplikasi yang berkasnya sudah jadi tetapi belum terbit.',
        },
        {
          title: 'Yang perlu Anda siapkan',
          items: [
            'Paket aplikasi bertanda tangan sesuai format Play Console.',
            'Ikon, gambar unggulan, dan tangkapan layar.',
            'Deskripsi aplikasi.',
            'URL kebijakan privasi.',
            'Jawaban formulir Data safety dan peringkat konten.',
            'Email kontak.',
          ],
        },
        {
          title: 'Syarat kelayakan',
          text: 'Aplikasi dan isinya harus milik Anda dan mengikuti kebijakan Google Play. Aplikasi yang hanya menampilkan sebuah situs memerlukan izin pemilik situs itu.',
        },
        {
          title: 'Kepemilikan dan pemindahan aplikasi',
          text: 'Aplikasi tetap milik Anda. Aplikasi berada di akun kami, dengan nama pengembang mengikuti akun itu, sampai Anda meminta pemindahan. Pemindahan dilakukan setelah pelunasan, bila Anda punya akun pengembang aktif yang memenuhi syarat Google.',
        },
      ],
    ),
    faqs: [
      {
        slug: 'play-store-lama-terbit',
        question: 'Berapa lama sampai aplikasi terbit?',
        answer: 'Bergantung peninjauan Google.',
      },
      {
        slug: 'play-store-pembaruan',
        question: 'Apakah ada jatah pembaruan aplikasi?',
        answer: 'Jumlahnya sesuai paket.',
      },
      {
        slug: 'play-store-pemilik-aplikasi',
        question: 'Siapa pemilik aplikasi yang diterbitkan?',
        answer: 'Anda; pemindahan akun tersedia setelah pelunasan.',
      },
    ],
  },
  'joki-koding': {
    headline: 'Joki Koding untuk Proyek Pribadi dan Bisnis',
    seoTitle: 'Joki Koding Proyek Pribadi dan Bisnis | Andika Putra Dev',
    seoDescription:
      'Bantuan koding untuk proyek pribadi dan bisnis: perbaikan bug, fitur, integrasi API, deploy, dan pairing. Tidak untuk tugas, skripsi, atau ujian.',
    body: page('Kami membantu mengerjakan kode proyek Anda, dari satu bug sampai proyek kecil.', [
      {
        title: 'Ruang lingkup',
        items: [
          'Perbaikan bug dan fitur baru.',
          'Merapikan kode yang sudah berjalan.',
          'Integrasi API dan deploy.',
          'Pairing dan konsultasi teknis.',
        ],
      },
      {
        title: 'Yang kami tolak',
        text: 'Skripsi, tugas, ujian, dan karya lain yang dinilai secara akademik. Pesanan seperti itu kami tolak.',
      },
      {
        title: 'Yang perlu Anda siapkan',
        items: ['Akses repositori.', 'Penjelasan masalah.', 'Kriteria selesai.'],
      },
      {
        title: 'Akses, kerahasiaan, dan kepemilikan kode',
        text: 'Akses bersifat terbatas dan dicabut setelah pekerjaan selesai. Isi proyek dirahasiakan. Kode menjadi milik Anda setelah pelunasan.',
      },
    ]),
    faqs: [
      {
        slug: 'koding-keamanan-kode',
        question: 'Apakah kode saya aman?',
        answer: 'Akses dibatasi dan dicabut setelah selesai, dan isi proyek dirahasiakan.',
      },
      {
        slug: 'koding-pemilik-kode',
        question: 'Siapa pemilik kode yang dikerjakan?',
        answer: 'Anda, setelah pelunasan.',
      },
    ],
  },
};
