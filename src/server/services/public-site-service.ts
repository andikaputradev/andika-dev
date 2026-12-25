import type { MediaDto } from '@/features/media/model';
import type { ImageAsset } from '@/components/media/cloudinary-image';
import { articleSources } from '@/features/articles/domain/sources';
import {
  ARTICLE_COVER_SHAPE,
  ARTICLES_PER_PAGE,
  MIN_INDEXED_TAG_ARTICLES,
  RELATED_ARTICLES,
  type TermKind,
} from '@/features/articles/model';
import type {
  ArchiveDto,
  ArticleDetailDto,
  ArticleDto,
  BodyDto,
  FaqDto,
  FaqGroupDto,
  LinkDto,
  ListDto,
  NavigationDto,
  PageDetailDto,
  PageDto,
  PolicyDto,
  ProjectDetailDto,
  ProjectDto,
  PublicItemDto,
  ServiceDetailDto,
  ServiceDto,
  SiteSettingsDto,
  SitemapEntryDto,
  TermDto,
  TestimonialDto,
} from '@/features/content/dto';
import { deriveContent } from '@/features/content/rich-text/derive';
import type { RichTextDoc } from '@/features/content/rich-text/types';
import type { SeoValues } from '@/features/content/seo-input';
import type { PageKind } from '@/features/pages/model';
import { PROJECT_COVER_SHAPE } from '@/features/projects/model';
import type { ImageShape } from '@/lib/media/transformations';
import {
  CONTACT_PATH,
  listPagePath,
  publicPathFor,
  termPath,
  type ContentEntity,
} from '@/lib/routes';
import type { Clock } from '@/server/clock';
import type { AppConfig } from '@/server/config';
import type { Database } from '@/server/db/database';
import {
  articleCovers,
  findDraft,
  findVisible,
  listVisible,
  sitemapEntries,
  visibleByIds,
  type VisibleRecord,
} from '@/server/repositories/content/public-reads';
import {
  inTerm,
  relatedArticleIds,
  tagIdsOf,
  visibleCategories,
  visibleTags,
  type VisibleTerm,
} from '@/server/repositories/content/public-taxonomy';
import type { SettingValues } from '@/features/settings/registry';

interface PublicSiteDeps {
  db: Database;
  clock: Clock;
  config: Pick<AppConfig, 'siteUrl' | 'siteStage'>;
  settings: { values: () => Promise<SettingValues> };
  media: { byIds: (ids: readonly string[]) => Promise<MediaDto[]> };
}

interface ReadOptions {
  draft?: boolean;
}

const MAX_ITEMS = 100;
const footerKinds: readonly PageKind[] = ['privacy', 'terms', 'accessibility', 'other'];

type Assets = ReadonlyMap<string, ImageAsset>;
type ServiceLink = LinkDto & { id: string; category: ServiceDto['category'] };

function toAsset(media: MediaDto): ImageAsset {
  return {
    publicId: media.publicId,
    cldVersion: media.cldVersion,
    width: media.width,
    height: media.height,
    altText: media.altText,
    isDecorative: media.isDecorative,
  };
}

function toTerm(kind: TermKind, term: VisibleTerm): TermDto {
  return {
    name: term.name,
    path: termPath(kind, term.slug),
    description: term.description,
    total: term.total,
    indexable: kind === 'category' || term.total >= MIN_INDEXED_TAG_ARTICLES,
  };
}

function pagesOf(path: string, total: number, lastModified: string) {
  return Array.from({ length: Math.ceil(total / ARTICLES_PER_PAGE) }, (_, index) => ({
    path: listPagePath(path, index + 1),
    lastModified,
  }));
}

export function createPublicSiteService(deps: PublicSiteDeps) {
  const { db, clock, config, settings, media } = deps;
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
    categories: readonly VisibleTerm[],
  ): ArticleDto {
    const { content } = record;
    const category = categories.find((item) => item.id === content.categoryId);
    return {
      ...baseOf('article', record, content, assets),
      title: content.title,
      excerpt: content.excerpt,
      type: content.type,
      cover: assets.get(content.coverMediaId ?? '') ?? null,
      category:
        category === undefined
          ? null
          : { name: category.name, path: termPath('category', category.slug) },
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

  function toProject(
    record: VisibleRecord<'project'>,
    assets: Assets,
    serviceLinks: readonly ServiceLink[],
  ): ProjectDto {
    const { content } = record;
    const service =
      serviceLinks.find(({ id }) => id === content.serviceId) ??
      serviceLinks.find(({ category }) => category === content.serviceCategory);
    return {
      ...baseOf('project', record, content, assets),
      title: content.title,
      categoryLabel: content.categoryLabel,
      serviceCategory: content.serviceCategory,
      summary: content.summary,
      cover: assets.get(content.coverMediaId ?? '') ?? null,
      clientLabel: content.clientLabel,
      service: service === undefined ? null : { name: service.name, path: service.path },
    };
  }

  async function serviceLinks(): Promise<ServiceLink[]> {
    return (await all('service')).map(({ id, content }) => ({
      id,
      category: content.category,
      name: content.name,
      path: publicPathFor('service', content.slug) ?? '/jasa',
    }));
  }

  async function toArticles(records: readonly VisibleRecord<'article'>[]): Promise<ArticleDto[]> {
    if (records.length === 0) return [];
    const [assets, categories] = await Promise.all([
      assetsOf(records.flatMap(({ content }) => [content.coverMediaId, content.ogMediaId])),
      visibleCategories(db, clock.now()),
    ]);
    return records.map((record) => toArticle(record, assets, categories));
  }

  async function shownWhenEnough<Entity extends 'project' | 'testimonial'>(
    entity: Entity,
  ): Promise<VisibleRecord<Entity>[]> {
    if (!open) return [];
    const [records, { publication }] = await Promise.all([all(entity), settings.values()]);
    const minimum =
      entity === 'project' ? publication.portfolioMinProjects : publication.testimonialsMinItems;
    return records.length >= minimum ? records : [];
  }

  async function projects(): Promise<ProjectDto[]> {
    const records = await shownWhenEnough('project');
    if (records.length === 0) return [];
    const [assets, links] = await Promise.all([
      assetsOf(records.flatMap(({ content }) => [content.coverMediaId, content.ogMediaId])),
      serviceLinks(),
    ]);
    return records.map((record) => toProject(record, assets, links));
  }

  async function testimonials(): Promise<TestimonialDto[]> {
    const records = await shownWhenEnough('testimonial');
    if (records.length === 0) return [];
    const links = new Map(
      (await shownWhenEnough('project')).map(({ id, content }) => [
        id,
        { name: content.title, path: publicPathFor('project', content.slug) ?? '/portofolio' },
      ]),
    );
    return records.map(({ id, content }) => ({
      id,
      authorName: content.authorName,
      authorRole: content.authorRole,
      authorOrganization: content.authorOrganization,
      quote: content.quote,
      sourceKind: content.sourceKind,
      project: links.get(content.projectId ?? '') ?? null,
    }));
  }

  async function generalFaqs(): Promise<VisibleRecord<'faq'>[]> {
    return (await all('faq')).filter(({ content }) => content.serviceId === null);
  }

  async function services(): Promise<ServiceDto[]> {
    const records = await all('service');
    const assets = await assetsOf(records.map(({ content }) => content.ogMediaId));
    return records.map((record) => toService(record, assets));
  }

  async function articles(query: { page: number; pageSize: number }): Promise<ListDto<ArticleDto>> {
    if (!open) return { items: [], total: 0, page: 1, pageCount: 1 };
    const { items, total, page, pageCount } = await listVisible(db, 'article', {
      ...query,
      now: clock.now(),
    });
    return { items: await toArticles(items), total, page, pageCount };
  }

  async function archive(kind: TermKind, slug: string, page: number): Promise<ArchiveDto | null> {
    if (!open) return null;
    const now = clock.now();
    const terms = await (kind === 'category' ? visibleCategories : visibleTags)(db, now);
    const term = terms.find((item) => item.slug === slug);
    if (term === undefined) return null;
    const list = await listVisible(db, 'article', {
      page,
      pageSize: ARTICLES_PER_PAGE,
      now,
      where: inTerm(db, kind, term.id),
    });
    if (list.page !== page) return null;
    return {
      items: await toArticles(list.items),
      total: list.total,
      page,
      pageCount: list.pageCount,
      term: toTerm(kind, term),
    };
  }

  async function pages(): Promise<PageDto[]> {
    const records = await all('page');
    return records.map((record) => toPage(record, new Map()));
  }

  return {
    services,
    articles,
    archive,
    categories: async (): Promise<TermDto[]> =>
      open
        ? (await visibleCategories(db, clock.now())).map((term) => toTerm('category', term))
        : [],
    pages,
    privacyPolicy: async (): Promise<PolicyDto | null> => {
      const policy = (await all('page')).find(({ content }) => content.kind === 'privacy');
      return policy === undefined
        ? null
        : { path: publicPathFor('page', policy.content.slug) ?? '/', version: policy.version };
    },
    projects,
    testimonials,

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
      const { body, coverMediaId, ogMediaId, categoryId, cluster } = record.content;
      const derived = deriveContent(body);
      const now = clock.now();
      const [assets, categories, liveTags, tagIds] = await Promise.all([
        assetsOf([coverMediaId, ogMediaId, ...derived.mediaIds]),
        visibleCategories(db, now),
        visibleTags(db, now),
        tagIdsOf(db, record.id),
      ]);
      const source = { id: record.id, categoryId, cluster, tagIds };
      const relatedIds = await relatedArticleIds(db, source, now, RELATED_ARTICLES);
      return {
        ...toArticle(record, assets, categories),
        ...bodyOf(body, assets),
        tags: liveTags
          .filter(({ id }) => tagIds.includes(id))
          .map((tag) => ({ name: tag.name, path: termPath('tag', tag.slug) })),
        related: await toArticles(await visibleByIds(db, 'article', relatedIds, now)),
        sources: articleSources(derived),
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

    project: async (slug: string, options: ReadOptions = {}): Promise<ProjectDetailDto | null> => {
      const record =
        options.draft === true
          ? await one('project', slug, options)
          : (await shownWhenEnough('project')).find(({ content }) => content.slug === slug);
      if (record === undefined) return null;
      const { content } = record;
      const [assets, links] = await Promise.all([
        assetsOf([content.coverMediaId, content.ogMediaId, ...content.gallery]),
        serviceLinks(),
      ]);
      return {
        ...toProject(record, assets, links),
        problem: content.problem,
        solution: content.solution,
        results: content.results,
        techStack: content.techStack,
        sourceUrl: content.sourceUrl,
        liveUrl: content.liveUrl,
        gallery: content.gallery.map((id) => assets.get(id)).filter((asset) => asset !== undefined),
      };
    },

    faqGroups: async (): Promise<FaqGroupDto[]> => {
      const groups = Map.groupBy(await generalFaqs(), ({ content }) => content.groupLabel);
      return [...groups].map(([label, records]) => ({ label, items: records.map(toFaq) }));
    },

    settings: async (): Promise<SiteSettingsDto> => {
      const values = await settings.values();
      const { ogMediaId } = values.seo_defaults;
      const assets = await assetsOf([ogMediaId]);
      return { ...values, shareImage: assets.get(ogMediaId ?? '') ?? null };
    },

    navigation: async (): Promise<NavigationDto> => {
      const [serviceItems, projectItems, articleItems, testimonialItems, faqItems, pageItems] =
        await Promise.all([
          services(),
          shownWhenEnough('project'),
          articles({ page: 1, pageSize: 1 }),
          shownWhenEnough('testimonial'),
          generalFaqs(),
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
          ...link('Contoh', '/portofolio', projectItems.length > 0),
          ...link('Blog', '/blog', articleItems.total > 0),
          ...(about === undefined ? [] : [{ label: 'Tentang', href: about.path }]),
        ],
        footer: [
          ...link('Testimoni', '/testimoni', testimonialItems.length > 0),
          ...link('FAQ', '/faq', faqItems.length > 0),
          ...link('Kontak', CONTACT_PATH, open),
          ...footerKinds.flatMap((kind) =>
            pageItems
              .filter((page) => page.kind === kind)
              .map((page) => ({ label: page.title, href: page.path })),
          ),
        ],
      };
    },

    sitemap: async (): Promise<SitemapEntryDto[]> => {
      if (!open) return [];
      const now = clock.now();
      const [serviceItems, projectItems, testimonialItems, faqItems, categories, tags] =
        await Promise.all([
          services(),
          shownWhenEnough('project'),
          shownWhenEnough('testimonial'),
          generalFaqs(),
          visibleCategories(db, now),
          visibleTags(db, now),
        ]);
      const entriesOf = async (entity: 'service' | 'project' | 'article' | 'page') =>
        (await sitemapEntries(db, config.siteUrl, now, [entity])).map(({ path, lastModified }) => ({
          path,
          lastModified: lastModified.toISOString(),
        }));
      const [serviceEntries, articleEntries, projectEntries, pageEntries] = await Promise.all([
        entriesOf('service'),
        entriesOf('article'),
        projectItems.length === 0 ? [] : entriesOf('project'),
        entriesOf('page'),
      ]);
      const picturesOf = new Map<string | null, { id: string; shape: ImageShape }[]>();
      for (const [slug, id] of await articleCovers(db, now)) {
        picturesOf.set(publicPathFor('article', slug), [{ id, shape: ARTICLE_COVER_SHAPE }]);
      }
      for (const { content } of projectItems) {
        const { slug, coverMediaId, gallery } = content;
        picturesOf.set(publicPathFor('project', slug), [
          ...(coverMediaId === null ? [] : [{ id: coverMediaId, shape: PROJECT_COVER_SHAPE }]),
          ...gallery.map((id) => ({ id, shape: 'fit' as const })),
        ]);
      }
      const assets = await assetsOf([...picturesOf.values()].flat().map(({ id }) => id));
      const withImages = (entry: SitemapEntryDto): SitemapEntryDto => {
        const images = (picturesOf.get(entry.path) ?? []).flatMap(({ id, shape }) => {
          const asset = assets.get(id);
          return asset === undefined ? [] : [{ asset, shape }];
        });
        return images.length === 0 ? entry : { ...entry, images };
      };
      const hub = (path: string, dates: readonly string[]) => {
        const lastModified = [...dates].sort().at(-1);
        return lastModified === undefined ? [] : [{ path, lastModified }];
      };
      const changed = (records: readonly { updatedAt: Date }[]) =>
        records.map(({ updatedAt }) => updatedAt.toISOString());
      const archives = (kind: TermKind, terms: readonly VisibleTerm[]) =>
        terms
          .map((term) => ({ ...toTerm(kind, term), updatedAt: term.updatedAt.toISOString() }))
          .filter(({ indexable }) => indexable)
          .flatMap(({ path, total, updatedAt }) => pagesOf(path, total, updatedAt));
      const priced = serviceItems.filter((service) => service.packages.length > 0);
      const { total: articleTotal } = await articles({ page: 1, pageSize: 1 });
      return [
        ...hub(
          '/',
          serviceItems.map(({ updatedAt }) => updatedAt),
        ),
        ...hub(
          '/jasa',
          serviceItems.map(({ updatedAt }) => updatedAt),
        ),
        ...hub(
          '/harga',
          priced.map(({ updatedAt }) => updatedAt),
        ),
        ...hub('/portofolio', changed(projectItems)),
        ...hub(
          '/blog',
          articleEntries.map(({ lastModified }) => lastModified),
        ).flatMap(({ path, lastModified }) => pagesOf(path, articleTotal, lastModified)),
        ...hub('/testimoni', changed(testimonialItems)),
        ...hub('/faq', changed(faqItems)),
        { path: CONTACT_PATH },
        ...archives('category', categories),
        ...archives('tag', tags),
        ...serviceEntries,
        ...projectEntries.map(withImages),
        ...articleEntries.map(withImages),
        ...pageEntries,
      ];
    },
  };
}
