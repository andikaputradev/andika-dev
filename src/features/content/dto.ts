import type { ArticleSource } from '@/features/articles/domain/sources';
import type { ArticleInput } from '@/features/articles/schemas';
import type { ServiceCategory } from '@/features/content/entities';
import type { PageKind } from '@/features/pages/model';
import type { PackageInput } from '@/features/services/schemas';
import type { ProjectInput } from '@/features/projects/schemas';
import type { SettingValues } from '@/features/settings/registry';
import type { TestimonialInput } from '@/features/testimonials/schemas';
import type { ImageAsset } from '@/components/media/cloudinary-image';
import type { ImageShape } from '@/lib/media/transformations';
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

export interface PolicyDto {
  path: string;
  version: number;
}

export interface LinkDto {
  name: string;
  path: string;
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

export interface FaqGroupDto {
  label: string;
  items: FaqDto[];
}

export interface ServiceDetailDto extends ServiceDto, BodyDto {
  faqs: FaqDto[];
}

export interface ArticleDto extends PublicItemDto {
  title: string;
  excerpt: string;
  type: ArticleInput['type'];
  cover: ImageAsset | null;
  category: LinkDto | null;
  cluster: ServiceCategory;
  authorName: string;
  readingMinutes: number;
}

export interface ArticleDetailDto extends ArticleDto, BodyDto {
  tags: LinkDto[];
  related: ArticleDto[];
  sources: ArticleSource[];
  wordCount: number;
  headings: { id: string; text: string; level: number }[];
}

export interface TermDto extends LinkDto {
  description: string | null;
  total: number;
  indexable: boolean;
}

export interface ArchiveDto extends ListDto<ArticleDto> {
  term: TermDto;
}

export interface ProjectDto extends PublicItemDto {
  title: string;
  categoryLabel: string;
  serviceCategory: ServiceCategory;
  summary: string;
  cover: ImageAsset | null;
  clientLabel: string;
  service: LinkDto | null;
}

export interface ProjectDetailDto
  extends
    ProjectDto,
    Pick<ProjectInput, 'problem' | 'solution' | 'results' | 'techStack' | 'sourceUrl' | 'liveUrl'> {
  gallery: ImageAsset[];
}

export interface TestimonialDto extends Pick<
  TestimonialInput,
  'authorName' | 'authorRole' | 'authorOrganization' | 'quote' | 'sourceKind'
> {
  id: string;
  project: LinkDto | null;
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
  lastModified?: string;
  images?: { asset: ImageAsset; shape: ImageShape }[];
}

interface NavLink {
  label: string;
  href: string;
}

export interface NavigationDto {
  header: NavLink[];
  footer: NavLink[];
}
