# ADR-011: SBOM memakai perintah bawaan pnpm 12

- Status: diterima
- Tanggal: 2026-10-27
- Sumber: registry npm (https://registry.npmjs.org, diakses 2026-10-27); keluaran perintah pada verification-log.md
- Alat: npm view, pnpm 12.15.0, Node 24.22.1

## Konteks

Brief mencantumkan @cyclonedx/cyclonedx-npm 6.0.1.

## Keputusan

Alat itu gagal pada proyek pnpm 12 dengan galat "Unexpected npmJsPath" [Terverifikasi: dijalankan]. Dipakai `pnpm sbom --sbom-format cyclonedx --sbom-type application --prod` yang menghasilkan CycloneDX 1.7 dengan 170 komponen. Skrip dinamai `sbom:generate` karena `sbom` adalah perintah bawaan pnpm.

## Alternatif

cyclonedx-npm dengan npm sebagai pengelola (ditolak: mengganti pengelola paket).

## Konsekuensi

Dependensi cyclonedx-npm dihapus dari package.json.

## Tingkat keyakinan

tinggi
