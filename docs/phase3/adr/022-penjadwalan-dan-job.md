# ADR-022: Penjadwalan berbasis waktu baca dan job idempoten bersewa

- Status: diterima
- Tanggal: 2026-12-22
- Sumber: kode pada cabang kerja Fase 3; verification-log.md Fase 3
- Alat: tinjauan kode, uji otomatis lokal

## Konteks

Cron Vercel tidak mengulang job yang gagal dan pada paket Hobby hanya berjalan sekali sehari. Konten terjadwal tidak boleh bergantung padanya.

## Keputusan

- `visibleNow` menganggap konten tampil bila berstatus terbit, atau terjadwal dan waktunya sudah lewat. Ketepatan terbit tidak bergantung pada cron.
- Job `publish-due` hanya merapikan status, menulis audit, dan menginvalidasi cache.
- Lima job berbagi satu rute `/api/cron/[job]`, dilindungi `CRON_SECRET`, memakai sewa di basis data (120 atau 280 detik), dan mencatat hasil pada `job_runs`.
- Setiap job idempoten dan dapat dijalankan manual dari dasbor.
- Jadwal dalam `crons`, bukan Vercel Schedules, karena Schedules masih beta publik. [Terverifikasi: dokumentasi Vercel, 2026-12-22]

## Alternatif

- Penerbitan hanya lewat cron: terlambat atau hilang bila cron gagal.
- Vercel Workflows atau Queues: menambah ketergantungan untuk pekerjaan harian yang kecil.

## Konsekuensi

- Fase 4 wajib memakai fungsi baca yang ada. Halaman statis dengan cache panjang harus membatasi umurnya sampai jadwal terdekat, atau menerima keterlambatan sampai `publish-due` berjalan.
- Jadwal harian dipilih supaya deploy tidak ditolak pada Hobby; `*/5` disarankan setelah Pro.
- Vercel menandai Cron Jobs sebagai fitur lama. Migrasi ke Schedules ditinjau saat fitur itu stabil.

## Tingkat keyakinan

tinggi untuk logika, sedang untuk keandalan cron Vercel
