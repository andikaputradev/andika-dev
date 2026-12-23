import type { ArticleInput } from '@/features/articles/schemas';
import type { ServiceCategory } from '@/features/content/entities';
import type { PageKind } from '@/features/pages/model';
import type { PackageInput } from '@/features/services/schemas';
import type { SettingValues } from '@/features/settings/registry';
import type { ImageAsset } from '@/components/media/cloudinary-image';
import type { RichTextDoc } from './rich-text/types';

export interface SeoDto {
  title: string | null;
  description: string | null;
  canonicalUrl: string | null;
  noindex: boolean;
  image: ImageAsset | null;
}

export interface PublicItemDto {
  id: string;
  slug: string;
  path: string;
  publishedAt: string;
  updatedAt: string;
  seo: SeoDto;
}

export interface BodyDto {
  body: RichTextDoc;
  media: Record<string, ImageAsset>;
}

export interface PackageDto extends Pick<
  PackageInput,
  | 'name'
  | 'slug'
  | 'audience'
  | 'outcome'
  | 'features'
  | 'durationText'
  | 'revisionCount'
  | 'isFeatured'
  | 'priceMinIdr'
  | 'priceMaxIdr'
  | 'priceUnit'
  | 'priceOnRequest'
> {
  serviceSlug: string;
}

export interface ServiceDto extends PublicItemDto {
  name: string;
  headline: string;
  category: ServiceCategory;
  summary: string;
  packages: PackageDto[];
}

export interface FaqDto {
  id: string;
  slug: string;
  question: string;
  answer: RichTextDoc;
  serviceId: string | null;
}

export interface ServiceDetailDto extends ServiceDto, BodyDto {
  faqs: FaqDto[];
}

export interface ArticleDto extends PublicItemDto {
  title: string;
  excerpt: string;
  type: ArticleInput['type'];
  cover: ImageAsset | null;
  category: { name: string; slug: string } | null;
  cluster: ServiceCategory;
  authorName: string;
  readingMinutes: number;
}

export interface ArticleDetailDto extends ArticleDto, BodyDto {
  tags: string[];
  wordCount: number;
  headings: { id: string; text: string; level: number }[];
}

export interface PageDto extends PublicItemDto {
  title: string;
  kind: PageKind;
}

export interface PageDetailDto extends PageDto, BodyDto {}

export interface SiteSettingsDto extends SettingValues {
  shareImage: ImageAsset | null;
}

export interface ListDto<Item> {
  items: Item[];
  total: number;
  page: number;
  pageCount: number;
}

export interface SitemapEntryDto {
  path: string;
  lastModified: string;
}

interface NavLink {
  label: string;
  href: string;
}

export interface NavigationDto {
  header: NavLink[];
  footer: NavLink[];
}
