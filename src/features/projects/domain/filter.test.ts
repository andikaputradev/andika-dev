import { describe, expect, it } from 'vitest';
import type { ProjectDto } from '@/features/content/dto';
import { projectFilters, projectsFor } from './filter';

function project(slug: string, service: ProjectDto['service']): ProjectDto {
  return {
    id: slug,
    slug,
    path: `/portofolio/${slug}`,
    title: slug,
    categoryLabel: 'Website',
    serviceCategory: 'website',
    summary: '',
    cover: null,
    clientLabel: '',
    service,
    publishedAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    seo: { title: null, description: null, canonicalUrl: null, noindex: false, image: null },
  };
}

const website = { name: 'Pembuatan Website', path: '/jasa/pembuatan-website' };
const items = [
  project('satu', website),
  project('dua', { name: 'Aplikasi Android', path: '/jasa/aplikasi' }),
  project('tiga', website),
  project('empat', null),
];

describe('saringan portofolio', () => {
  it('menyusun satu pilihan per layanan yang punya contoh', () => {
    expect(projectFilters(items)).toEqual([
      {
        slug: 'pembuatan-website',
        name: 'Pembuatan Website',
        href: '/portofolio?layanan=pembuatan-website',
      },
      { slug: 'aplikasi', name: 'Aplikasi Android', href: '/portofolio?layanan=aplikasi' },
    ]);
  });

  it('hanya menampilkan contoh layanan yang dipilih', () => {
    expect(projectsFor(items, 'pembuatan-website').map(({ slug }) => slug)).toEqual([
      'satu',
      'tiga',
    ]);
    expect(projectsFor(items, 'lain')).toEqual([]);
  });
});
