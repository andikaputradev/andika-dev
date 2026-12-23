import type { MediaDto } from '@/features/media/model';
import type { ImageAsset } from '@/components/media/cloudinary-image';
import type {
  ArticleDetailDto,
  ArticleDto,
  BodyDto,
  FaqDto,
  ListDto,
  NavigationDto,
  PageDetailDto,
  PageDto,
  PublicItemDto,
  ServiceDetailDto,
  ServiceDto,
  SiteSettingsDto,
  SitemapEntryDto,
} from '@/features/content/dto';
import { deriveContent } from '@/features/content/rich-text/derive';
import type { RichTextDoc } from '@/features/content/rich-text/types';
import type { SeoValues } from '@/features/content/seo-input';
import type { PageKind } from '@/features/pages/model';
import { publicPathFor, type ContentEntity } from '@/lib/routes';
import type { Clock } from '@/server/clock';
import type { AppConfig } from '@/server/config';
import type { Database } from '@/server/db/database';
import {
  findDraft,
  findVisible,
  listVisible,
  sitemapEntries,
  type VisibleRecord,
} from '@/server/repositories/content/public-reads';
import type { TermRecord } from '@/server/repositories/taxonomy-repository';
import type { SettingValues } from '@/features/settings/registry';

interface PublicSiteDeps {
  db: Database;
  clock: Clock;
  config: Pick<AppConfig, 'siteUrl' | 'siteStage'>;
  settings: { values: () => Promise<SettingValues> };
  media: { byIds: (ids: readonly string[]) => Promise<MediaDto[]> };
  taxonomy: { categories: () => Promise<TermRecord[]> };
}

interface ReadOptions {
  draft?: boolean;
}

const MAX_ITEMS = 100;
const routedEntities = ['service', 'article', 'page'] as const;
const footerKinds: readonly PageKind[] = ['privacy', 'terms', 'accessibility', 'other'];

type Assets = ReadonlyMap<string, ImageAsset>;

function toAsset(media: MediaDto): ImageAsset {
  return {
    publicId: media.publicId,
    cldVersion: media.cldVersion,
    width: media.width,
    height: media.height,
    altText: media.altText,
    isDecorative: media.isDecorative,
    blurDataUrl: media.blurDataUrl,
  };
}

function latest(items: readonly { updatedAt: string }[]): string | undefined {
  return items
    .map((item) => item.updatedAt)
    .sort()
    .at(-1);
}

export function createPublicSiteService(deps: PublicSiteDeps) {
  const { db, clock, config, settings, media, taxonomy } = deps;
  const open = config.siteStage !== 'coming-soon';

  async function assetsOf(ids: readonly (string | null)[]): Promise<Assets> {
    const wanted = [...new Set(ids.filter((id) => id !== null))];
    if (wanted.length === 0) return new Map();
    const found = await media.byIds(wanted);
    return new Map(
      found.filter(({ kind }) => kind === 'image').map((item) => [item.id, toAsset(item)]),
    );
  }

  function baseOf(
    entity: ContentEntity,
    record: Pick<VisibleRecord<ContentEntity>, 'id' | 'publishedAt' | 'updatedAt'>,
    content: SeoValues & { slug: string; coverMediaId?: string | null },
    assets: Assets,
  ): PublicItemDto {
    return {
      id: record.id,
      slug: content.slug,
      path: publicPathFor(entity, content.slug) ?? '/',
      publishedAt: record.publishedAt.toISOString(),
      updatedAt: record.updatedAt.toISOString(),
      seo: {
        title: content.seoTitle,
        description: content.seoDescription,
        canonicalUrl: content.canonicalUrl,
        noindex: content.noindex,
        image:
          assets.get(content.ogMediaId ?? '') ?? assets.get(content.coverMediaId ?? '') ?? null,
      },
    };
  }

  function bodyOf(body: RichTextDoc, assets: Assets): BodyDto {
    const ids = deriveContent(body).mediaIds;
    return {
      body,
      media: Object.fromEntries(
        ids.flatMap((id) => {
          const asset = assets.get(id);
          return asset === undefined ? [] : [[id, asset]];
        }),
      ),
    };
  }

  async function all<Entity extends ContentEntity>(
    entity: Entity,
  ): Promise<VisibleRecord<Entity>[]> {
    if (!open) return [];
    const query = { page: 1, pageSize: MAX_ITEMS, now: clock.now() };
    return (await listVisible(db, entity, query)).items;
  }

  function one<Entity extends ContentEntity>(
    entity: Entity,
    slug: string,
    { draft = false }: ReadOptions,
  ): Promise<VisibleRecord<Entity> | undefined> {
    if (!open) return Promise.resolve(undefined);
    return (draft ? findDraft : findVisible)(db, entity, slug, clock.now());
  }

  function toService(record: VisibleRecord<'service'>, assets: Assets): ServiceDto {
    const { content } = record;
    return {
      ...baseOf('service', record, content, assets),
      name: content.name,
      headline: content.headline ?? content.name,
      category: content.category,
      summary: content.summary,
      packages: content.packages
        .filter((item) => item.active)
        .map((item) => ({
          serviceSlug: content.slug,
          name: item.name,
          slug: item.slug,
          audience: item.audience,
          outcome: item.outcome,
          features: item.features,
          durationText: item.durationText,
          revisionCount: item.revisionCount,
          isFeatured: item.isFeatured,
          priceMinIdr: item.priceMinIdr,
          priceMaxIdr: item.priceMaxIdr,
          priceUnit: item.priceUnit,
          priceOnRequest: item.priceOnRequest,
        })),
    };
  }

  function toArticle(
    record: VisibleRecord<'article'>,
    assets: Assets,
    categories: readonly TermRecord[],
  ): ArticleDto {
    const { content } = record;
    const category = categories.find((item) => item.id === content.categoryId);
    return {
      ...baseOf('article', record, content, assets),
      title: content.title,
      excerpt: content.excerpt,
      type: content.type,
      cover: assets.get(content.coverMediaId ?? '') ?? null,
      category: category === undefined ? null : { name: category.name, slug: category.slug },
      cluster: content.cluster,
      authorName: content.authorName,
      readingMinutes: deriveContent(content.body).readingMinutes,
    };
  }

  function toPage(record: VisibleRecord<'page'>, assets: Assets): PageDto {
    const { content } = record;
    return {
      ...baseOf('page', record, content, assets),
      title: content.title,
      kind: content.kind,
    };
  }

  function toFaq({ id, content }: VisibleRecord<'faq'>): FaqDto {
    return {
      id,
      slug: content.slug,
      question: content.question,
      answer: content.answer,
      serviceId: content.serviceId,
    };
  }

  async function services(): Promise<ServiceDto[]> {
    const records = await all('service');
    const assets = await assetsOf(records.map(({ content }) => content.ogMediaId));
    return records.map((record) => toService(record, assets));
  }

  async function articles(query: { page: number; pageSize: number }): Promise<ListDto<ArticleDto>> {
    if (!open) return { items: [], total: 0, page: 1, pageCount: 1 };
    const list = await listVisible(db, 'article', { ...query, now: clock.now() });
    const [assets, categories] = await Promise.all([
      assetsOf(list.items.flatMap(({ content }) => [content.coverMediaId, content.ogMediaId])),
      list.total === 0 ? [] : taxonomy.categories(),
    ]);
    return {
      items: list.items.map((record) => toArticle(record, assets, categories)),
      total: list.total,
      page: list.page,
      pageCount: list.pageCount,
    };
  }

  async function pages(): Promise<PageDto[]> {
    const records = await all('page');
    return records.map((record) => toPage(record, new Map()));
  }

  return {
    services,
    articles,
    pages,

    service: async (slug: string, options: ReadOptions = {}): Promise<ServiceDetailDto | null> => {
      const record = await one('service', slug, options);
      if (record === undefined) return null;
      const { body, ogMediaId } = record.content;
      const [assets, faqs] = await Promise.all([
        assetsOf([ogMediaId, ...deriveContent(body).mediaIds]),
        all('faq'),
      ]);
      return {
        ...toService(record, assets),
        ...bodyOf(body, assets),
        faqs: faqs.filter(({ content }) => content.serviceId === record.id).map(toFaq),
      };
    },

    article: async (slug: string, options: ReadOptions = {}): Promise<ArticleDetailDto | null> => {
      const record = await one('article', slug, options);
      if (record === undefined) return null;
      const { body, coverMediaId, ogMediaId, tags } = record.content;
      const derived = deriveContent(body);
      const [assets, categories] = await Promise.all([
        assetsOf([coverMediaId, ogMediaId, ...derived.mediaIds]),
        taxonomy.categories(),
      ]);
      return {
        ...toArticle(record, assets, categories),
        ...bodyOf(body, assets),
        tags,
        wordCount: derived.wordCount,
        headings: derived.headings,
      };
    },

    page: async (slug: string, options: ReadOptions = {}): Promise<PageDetailDto | null> => {
      const record = await one('page', slug, options);
      if (record === undefined) return null;
      const { body, ogMediaId } = record.content;
      const assets = await assetsOf([ogMediaId, ...deriveContent(body).mediaIds]);
      return { ...toPage(record, assets), ...bodyOf(body, assets) };
    },

    generalFaqs: async (): Promise<FaqDto[]> =>
      (await all('faq')).filter(({ content }) => content.serviceId === null).map(toFaq),

    settings: async (): Promise<SiteSettingsDto> => {
      const values = await settings.values();
      const { ogMediaId } = values.seo_defaults;
      const assets = await assetsOf([ogMediaId]);
      return { ...values, shareImage: assets.get(ogMediaId ?? '') ?? null };
    },

    navigation: async (): Promise<NavigationDto> => {
      const [serviceItems, articleItems, pageItems] = await Promise.all([
        services(),
        articles({ page: 1, pageSize: 1 }),
        pages(),
      ]);
      const link = (label: string, href: string, shown: boolean) =>
        shown ? [{ label, href }] : [];
      const about = pageItems.find((page) => page.kind === 'about');
      return {
        header: [
          ...link('Jasa', '/jasa', serviceItems.length > 0),
          ...link(
            'Harga',
            '/harga',
            serviceItems.some((service) => service.packages.length > 0),
          ),
          ...link('Blog', '/blog', articleItems.total > 0),
          ...(about === undefined ? [] : [{ label: 'Tentang', href: about.path }]),
        ],
        footer: footerKinds.flatMap((kind) =>
          pageItems
            .filter((page) => page.kind === kind)
            .map((page) => ({ label: page.title, href: page.path })),
        ),
      };
    },

    sitemap: async (): Promise<SitemapEntryDto[]> => {
      if (!open) return [];
      const [serviceItems, records] = await Promise.all([
        services(),
        sitemapEntries(db, config.siteUrl, clock.now(), routedEntities),
      ]);
      const entries = records.map(({ path, lastModified }) => ({
        path,
        updatedAt: lastModified.toISOString(),
      }));
      const hub = (path: string, items: readonly { updatedAt: string }[]) => {
        const lastModified = latest(items);
        return lastModified === undefined ? [] : [{ path, lastModified }];
      };
      return [
        ...hub('/', serviceItems),
        ...hub('/jasa', serviceItems),
        ...hub(
          '/harga',
          serviceItems.filter((service) => service.packages.length > 0),
        ),
        ...hub(
          '/blog',
          entries.filter(({ path }) => path.startsWith('/blog/')),
        ),
        ...entries.map(({ path, updatedAt }) => ({ path, lastModified: updatedAt })),
      ];
    },
  };
}
