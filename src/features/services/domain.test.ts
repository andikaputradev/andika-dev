import { describe, expect, it } from 'vitest';
import { finderNeeds } from '@/content/finder';
import type { PackageDto, ServiceDto } from '@/features/content/dto';
import { packageSeeds, serviceSeeds } from '@/server/db/seed/data';
import { assemblerPackages, matchPackage, type ModuleId } from './domain/assembler';
import { finderOptions } from './domain/finder';
import { finderMessage } from './domain/finder-model';
import { addOns, mainPackages, packagePriceLabel, startingPrice } from './domain/pricing';

function seededServices(): ServiceDto[] {
  return serviceSeeds.map((service) => ({
    id: service.slug,
    slug: service.slug,
    path: `/jasa/${service.slug}`,
    name: service.name,
    headline: service.name,
    category: service.category,
    summary: service.summary,
    publishedAt: '2026-12-01T03:00:00.000Z',
    updatedAt: '2026-12-01T03:00:00.000Z',
    seo: { title: null, description: null, canonicalUrl: null, noindex: false, image: null },
    packages: packageSeeds
      .filter((item) => item.serviceSlug === service.slug)
      .map((item): PackageDto => ({
        serviceSlug: service.slug,
        name: item.name,
        slug: item.slug,
        audience: item.audience,
        outcome: item.outcome,
        features: [],
        durationText: item.durationText ?? null,
        revisionCount: null,
        isFeatured: false,
        priceMinIdr: item.priceMinIdr ?? null,
        priceMaxIdr: item.priceMaxIdr ?? null,
        priceUnit: item.priceUnit ?? 'per_project',
        priceOnRequest: false,
      })),
  }));
}

const services = seededServices();
const website = services[0];
const plain = (text: string) => text.replaceAll('\u00a0', ' ');

describe('perakit', () => {
  it.each<[ModuleId[], string]>([
    [[], 'landing'],
    [['halaman'], 'profil-usaha'],
    [['katalog'], 'toko-katalog'],
    [['halaman', 'katalog'], 'toko-katalog'],
    [['pendaftaran'], 'sekolah'],
    [['halaman', 'pendaftaran'], 'sekolah'],
    [['katalog', 'pendaftaran'], 'sistem-kustom'],
    [['halaman', 'katalog', 'pendaftaran'], 'sistem-kustom'],
  ])('%j menjadi %s', (installed, expected) => {
    expect(matchPackage(new Set(installed))).toBe(expected);
  });

  it('hanya menunjuk paket yang ada di data awal', () => {
    const slugs = website?.packages.map((item) => item.slug);
    expect(slugs).toEqual(expect.arrayContaining([...assemblerPackages]));
  });
});

describe('harga paket', () => {
  it('menulis satuan hanya bila bukan per proyek', () => {
    const base = { priceMaxIdr: null, priceOnRequest: false } as const;
    expect(plain(packagePriceLabel({ ...base, priceMinIdr: 100_000, priceUnit: 'per_hour' }))).toBe(
      'Mulai Rp 100.000 per jam',
    );
    expect(
      plain(packagePriceLabel({ ...base, priceMinIdr: 750_000, priceUnit: 'per_project' })),
    ).toBe('Mulai Rp 750.000');
    expect(
      packagePriceLabel({
        priceMinIdr: null,
        priceMaxIdr: null,
        priceUnit: 'per_hour',
        priceOnRequest: true,
      }),
    ).toBe('Tanya harga');
  });

  it('menghitung harga mulai tanpa tambahan dan mengosongkannya bila tak ada angka', () => {
    if (website === undefined) throw new Error('Layanan website tidak ada');
    expect(plain(startingPrice(website) ?? '')).toBe('Mulai Rp 750.000');
    expect(mainPackages(website)).toHaveLength(5);
    expect(addOns(website).map((item) => item.priceUnit)).toContain('per_page');
    expect(startingPrice({ packages: [] })).toBeNull();
    const hourly = website.packages.map((item, index) =>
      index === 0
        ? { ...item, priceMinIdr: 75_000, priceMaxIdr: null, priceUnit: 'per_30_minutes' as const }
        : item,
    );
    expect(plain(startingPrice({ packages: hourly }) ?? '')).toBe('Mulai Rp 75.000 per 30 menit');
  });
});

describe('penentu paket', () => {
  it('menemukan paket untuk setiap jawaban memakai data awal', () => {
    const options = finderOptions(services);
    expect(options.map((option) => option.purposes.length)).toEqual(
      finderNeeds.map((need) => need.purposes.length),
    );
    expect(plain(options[0]?.notReady ?? '')).toBe(
      'Teks halaman dapat kami tuliskan sebagai tambahan. Mulai Rp 300.000 per halaman.',
    );
    expect(options[1]?.purposes[0]?.result.href).toBe(
      '/jasa/pembuatan-aplikasi-android#paket-konversi-website',
    );
  });

  it('membuang jawaban yang paket atau layanannya tidak tampil', () => {
    const trimmed = services
      .slice(0, 1)
      .map((item) => ({ ...item, packages: item.packages.slice(0, 2) }));
    expect(finderOptions(trimmed)).toMatchObject([{ id: 'website', purposes: [{ id: 'profil' }] }]);
    expect(finderOptions([])).toEqual([]);
  });

  it('merangkum jawaban menjadi pesan', () => {
    expect(
      finderMessage('Andika Putra Dev', {
        need: 'Website',
        purpose: 'Menjual produk',
        ready: false,
        packageName: 'Toko atau Katalog',
      }),
    ).toBe(
      'Halo Andika Putra Dev, ini hasil penentu paket saya. Kebutuhan: Website. Tujuan: Menjual produk. Konten dan berkas: belum siap. Paket: Toko atau Katalog. Mohon estimasi tertulisnya.',
    );
  });
});
