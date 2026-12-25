import type { PublishIssue } from '@/features/content/issues';
import {
  countWords,
  deriveContent,
  type DerivedContent,
} from '@/features/content/rich-text/derive';
import type { RichTextDoc } from '@/features/content/rich-text/types';
import type { ContentEntity } from '@/lib/routes';
import { SLUG_PATTERN } from '@/lib/slug';
import { characterCount, isHttpsUrl } from '@/lib/validation';
import { genericAnchors, seoThresholds } from './config';

interface LintImage {
  field: string;
  alt: string | null;
  decorative: boolean;
}

export interface LintDocument {
  entity: ContentEntity;
  title: string;
  slug: string;
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  hasOgImage: boolean;
  excerpt: string | null;
  images: LintImage[];
  body: RichTextDoc | null;
}

export interface LintFacts {
  siteHost: string;
  brokenLinks: readonly string[];
  duplicateTitle: boolean;
  duplicateSlug: boolean;
}

interface RuleContext {
  document: LintDocument;
  facts: LintFacts;
  content: DerivedContent;
}

type Finding = Omit<PublishIssue, 'id' | 'level'>;

interface LintRule {
  id: string;
  level: PublishIssue['level'];
  check: (context: RuleContext) => Finding[];
}

function when(condition: boolean, finding: Finding): Finding[] {
  return condition ? [finding] : [];
}

function isBlank(value: string | null): boolean {
  return value === null || value.trim() === '';
}

function outside(value: string | null, range: { min: number; max: number }): boolean {
  if (value === null || value.trim() === '') return false;
  const length = characterCount(value.trim());
  return length < range.min || length > range.max;
}

function allImages({ document, content }: RuleContext): LintImage[] {
  return [
    ...document.images,
    ...content.images.map((image) => ({ field: 'body', alt: image.alt, decorative: false })),
  ];
}

export function averageSentenceLength(text: string): number {
  const sentences = text
    .split(/[.!?]+(?:\s|$)|\n+/u)
    .map(countWords)
    .filter((words) => words > 0);
  if (sentences.length === 0) return 0;
  return sentences.reduce((sum, words) => sum + words, 0) / sentences.length;
}

function headingJumps(headings: DerivedContent['headings']): string[] {
  const jumps: string[] = [];
  let previous = 1;
  for (const heading of headings) {
    if (heading.level > previous + 1) jumps.push(heading.text);
    previous = heading.level;
  }
  return jumps;
}

const { title, description } = seoThresholds;

export const lintRules: readonly LintRule[] = [
  {
    id: 'judul-kosong',
    level: 'error',
    check: ({ document }) =>
      when(isBlank(document.seoTitle), {
        field: 'seoTitle',
        message: 'Judul SEO belum diisi.',
        suggestion: `Tulis judul ${title.min} sampai ${title.max} karakter.`,
      }),
  },
  {
    id: 'deskripsi-kosong',
    level: 'error',
    check: ({ document }) =>
      when(isBlank(document.seoDescription), {
        field: 'seoDescription',
        message: 'Deskripsi SEO belum diisi.',
        suggestion: `Ringkas manfaat halaman dalam ${description.min} sampai ${description.max} karakter.`,
      }),
  },
  {
    id: 'alt-hilang',
    level: 'error',
    check: (context) =>
      allImages(context)
        .filter((image) => !image.decorative && isBlank(image.alt))
        .map((image) => ({
          field: image.field,
          message: 'Ada gambar tanpa teks alternatif.',
          suggestion: 'Tulis isi gambar, atau tandai dekoratif di pustaka media.',
        })),
  },
  {
    id: 'tautan-rusak',
    level: 'error',
    check: ({ facts }) =>
      facts.brokenLinks.map((path) => ({
        field: 'body',
        message: `Tautan internal ${path} tidak mengarah ke halaman yang ada.`,
        suggestion: 'Pilih ulang tujuan lewat pemilih tautan internal.',
      })),
  },
  {
    id: 'slug-tidak-valid',
    level: 'error',
    check: ({ document }) =>
      when(!SLUG_PATTERN.test(document.slug), {
        field: 'slug',
        message: 'Slug hanya boleh memuat huruf kecil, angka, dan tanda hubung.',
      }),
  },
  {
    id: 'canonical-tidak-valid',
    level: 'error',
    check: ({ document, facts }) => {
      const value = document.canonicalUrl;
      if (value === null) return [];
      const valid = isHttpsUrl(value) && new URL(value).host === facts.siteHost;
      return when(!valid, {
        field: 'canonicalUrl',
        message: `Canonical harus alamat https pada domain ${facts.siteHost}.`,
      });
    },
  },
  {
    id: 'judul-panjang',
    level: 'warning',
    check: ({ document }) =>
      when(outside(document.seoTitle, title), {
        field: 'seoTitle',
        message: `Judul SEO di luar ${title.min} sampai ${title.max} karakter.`,
        suggestion: 'Judul yang terlalu panjang dapat terpotong di hasil pencarian.',
      }),
  },
  {
    id: 'deskripsi-panjang',
    level: 'warning',
    check: ({ document }) =>
      when(outside(document.seoDescription, description), {
        field: 'seoDescription',
        message: `Deskripsi SEO di luar ${description.min} sampai ${description.max} karakter.`,
      }),
  },
  {
    id: 'loncatan-heading',
    level: 'warning',
    check: ({ content }) =>
      headingJumps(content.headings).map((text) => ({
        field: 'body',
        message: `Subjudul "${text}" melompati satu tingkat.`,
        suggestion: 'Urutkan H2, lalu H3, lalu H4.',
      })),
  },
  {
    id: 'jangkar-generik',
    level: 'warning',
    check: ({ content }) =>
      content.links
        .filter((link) =>
          (genericAnchors as readonly string[]).includes(link.text.trim().toLowerCase()),
        )
        .map((link) => ({
          field: 'body',
          message: `Teks tautan "${link.text.trim()}" tidak menjelaskan tujuan.`,
          suggestion: 'Tulis nama halaman yang dituju.',
        })),
  },
  {
    id: 'alt-panjang',
    level: 'warning',
    check: (context) =>
      allImages(context)
        .filter((image) => (image.alt?.length ?? 0) > seoThresholds.altMax)
        .map((image) => ({
          field: image.field,
          message: `Teks alternatif melebihi ${seoThresholds.altMax} karakter.`,
        })),
  },
  {
    id: 'kalimat-panjang',
    level: 'warning',
    check: ({ content }) =>
      when(averageSentenceLength(content.plainText) > seoThresholds.averageSentenceWords, {
        field: 'body',
        message: `Rata-rata kalimat lebih dari ${seoThresholds.averageSentenceWords} kata.`,
        suggestion: 'Pecah kalimat panjang agar mudah dibaca.',
      }),
  },
  {
    id: 'judul-duplikat',
    level: 'warning',
    check: ({ facts }) =>
      when(facts.duplicateTitle, {
        field: 'seoTitle',
        message: 'Judul yang sama sudah dipakai konten lain.',
      }),
  },
  {
    id: 'slug-duplikat',
    level: 'warning',
    check: ({ facts }) =>
      when(facts.duplicateSlug, {
        field: 'slug',
        message: 'Slug yang sama dipakai konten jenis lain.',
      }),
  },
  {
    id: 'artikel-pendek',
    level: 'warning',
    check: ({ document, content }) =>
      when(document.entity === 'article' && content.wordCount < seoThresholds.articleMinWords, {
        field: 'body',
        message: `Artikel kurang dari ${seoThresholds.articleMinWords} kata.`,
      }),
  },
  {
    id: 'tanpa-og',
    level: 'info',
    check: ({ document }) =>
      when(!document.hasOgImage, {
        field: 'ogMediaId',
        message: 'Gambar berbagi belum dipilih; kartu bawaan dari judul dipakai.',
      }),
  },
  {
    id: 'kutipan-kosong',
    level: 'info',
    check: ({ document }) =>
      when(document.excerpt !== null && document.excerpt.trim() === '', {
        field: 'excerpt',
        message: 'Kutipan kosong; ringkasan akan diambil dari isi.',
      }),
  },
  {
    id: 'tanpa-tautan-internal',
    level: 'info',
    check: ({ document, content }) =>
      when(document.body !== null && content.internalPaths.length === 0, {
        field: 'body',
        message: 'Belum ada tautan ke halaman lain di situs ini.',
      }),
  },
];

export function lintContent(document: LintDocument, facts: LintFacts): PublishIssue[] {
  const content = deriveContent(document.body ?? { type: 'doc', content: [] });
  const context: RuleContext = { document, facts, content };
  return lintRules.flatMap((rule) =>
    rule.check(context).map((finding) => ({ id: rule.id, level: rule.level, ...finding })),
  );
}
