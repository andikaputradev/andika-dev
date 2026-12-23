import type {
  BlogPosting,
  BreadcrumbList,
  CreativeWork,
  ImageObject,
  ItemList,
  Offer,
  Organization,
  Person,
  ProfessionalService,
  Service,
  WebPage,
  WebSite,
} from 'schema-dts';
import type { ArticleDto, PackageDto, ProjectDetailDto, ServiceDto } from '@/features/content/dto';
import { priceUnitLabels } from '@/features/services/model';
import { absoluteUrl } from './metadata';
import { fullImageOf, shareImageOf, type ShareImage, type SiteContext } from './site-context';

export type GraphSite = Omit<SiteContext, 'indexing' | 'titleSuffix' | 'shareImage'>;

export interface Crumb {
  name: string;
  path: string;
}

type GraphNode =
  | BlogPosting
  | BreadcrumbList
  | CreativeWork
  | ImageObject
  | ItemList
  | Organization
  | Person
  | ProfessionalService
  | Service
  | WebPage
  | WebSite;

export interface Graph {
  '@context': 'https://schema.org';
  '@graph': GraphNode[];
}

interface PageGraphInput {
  path: string;
  name: string;
  description: string;
  type?: 'WebPage' | 'CollectionPage' | 'AboutPage' | 'ContactPage';
  publishedAt?: string;
  updatedAt?: string;
  crumbs: readonly Crumb[];
  nodes: readonly GraphNode[];
  about?: string;
}

const LANGUAGE = 'id';
const MAX_HEADLINE = 110;

const organizationId = (site: GraphSite) => `${site.origin}/#organization`;
const personId = (site: GraphSite) => `${site.origin}/#person`;
const websiteId = (site: GraphSite) => `${site.origin}/#website`;
const fragment = (site: GraphSite, path: string, name: string) =>
  `${absoluteUrl(site.origin, path)}#${name}`;

function imageNode(id: string, image: ShareImage): ImageObject {
  return {
    '@type': 'ImageObject',
    '@id': id,
    url: image.url,
    contentUrl: image.url,
    width: { '@type': 'QuantitativeValue', value: image.width, unitCode: 'E37' },
    height: { '@type': 'QuantitativeValue', value: image.height, unitCode: 'E37' },
    ...(image.alt === '' ? {} : { caption: image.alt }),
  };
}

function organizationNode(site: GraphSite): Organization | ProfessionalService {
  return {
    '@type': site.schemaType,
    '@id': organizationId(site),
    name: site.name,
    url: absoluteUrl(site.origin, '/'),
    logo: { '@id': `${site.origin}/#logo` },
    image: { '@id': `${site.origin}/#logo` },
    description: site.description,
    founder: { '@id': personId(site) },
    telephone: site.telephone,
    email: site.email,
    areaServed: { '@type': 'Country', name: 'Indonesia' },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: site.telephone,
      email: site.email,
      availableLanguage: LANGUAGE,
    },
    ...(site.sameAs.length === 0 ? {} : { sameAs: site.sameAs }),
    ...(site.address === null
      ? {}
      : {
          address: {
            '@type': 'PostalAddress' as const,
            streetAddress: site.address,
            addressCountry: 'ID',
          },
        }),
  };
}

export function breadcrumbNode(site: GraphSite, crumbs: readonly Crumb[]): BreadcrumbList {
  return {
    '@type': 'BreadcrumbList',
    '@id': fragment(site, crumbs.at(-1)?.path ?? '/', 'breadcrumb'),
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(site.origin, crumb.path),
    })),
  };
}

export function itemListNode(site: GraphSite, path: string, items: readonly Crumb[]): ItemList {
  return {
    '@type': 'ItemList',
    '@id': fragment(site, path, 'daftar'),
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: absoluteUrl(site.origin, item.path),
    })),
  };
}

function offerFor(site: GraphSite, service: ServiceDto, item: PackageDto): Offer | null {
  const { priceMinIdr: min, priceMaxIdr: max, priceUnit } = item;
  if (item.priceOnRequest || min === null) return null;
  const perUnit = priceUnit !== 'per_project';
  const base = {
    '@type': 'Offer' as const,
    name: item.name,
    description: item.outcome,
    url: fragment(site, service.path, `paket-${item.slug}`),
    seller: { '@id': organizationId(site) },
  };
  if (min === max && !perUnit) return { ...base, price: min, priceCurrency: 'IDR' };
  return {
    ...base,
    priceSpecification: {
      '@type': perUnit ? 'UnitPriceSpecification' : 'PriceSpecification',
      priceCurrency: 'IDR',
      ...(min === max ? { price: min } : { minPrice: min }),
      ...(max === null || min === max ? {} : { maxPrice: max }),
      ...(perUnit ? { unitText: priceUnitLabels[priceUnit] } : {}),
    },
  };
}

export function serviceNode(site: GraphSite, service: ServiceDto): Service {
  const offers = service.packages
    .map((item) => offerFor(site, service, item))
    .filter((offer) => offer !== null);
  return {
    '@type': 'Service',
    '@id': fragment(site, service.path, 'service'),
    name: service.name,
    serviceType: service.name,
    description: service.summary,
    url: absoluteUrl(site.origin, service.path),
    provider: { '@id': organizationId(site) },
    areaServed: { '@type': 'Country', name: 'Indonesia' },
    ...(offers.length === 0 ? {} : { offers }),
  };
}

function shorten(text: string): string {
  if (text.length <= MAX_HEADLINE) return text;
  const cut = text.slice(0, MAX_HEADLINE + 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), 1)).trim();
}

export function articleNode(site: GraphSite, article: ArticleDto): GraphNode[] {
  const imageId = fragment(site, article.path, 'primaryimage');
  const byOwner = article.authorName === site.owner;
  return [
    {
      '@type': 'BlogPosting',
      '@id': fragment(site, article.path, 'article'),
      headline: shorten(article.title),
      ...(article.excerpt === '' ? {} : { description: article.excerpt }),
      ...(article.cover === null ? {} : { image: { '@id': imageId } }),
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      author: byOwner ? { '@id': personId(site) } : { '@type': 'Person', name: article.authorName },
      publisher: { '@id': organizationId(site) },
      mainEntityOfPage: { '@id': fragment(site, article.path, 'webpage') },
      inLanguage: LANGUAGE,
      ...(article.category === null ? {} : { articleSection: article.category.name }),
    },
    ...(article.cover === null
      ? []
      : [imageNode(imageId, shareImageOf(article.cover, site.origin))]),
  ];
}

export function projectNodes(site: GraphSite, project: ProjectDetailDto): GraphNode[] {
  const images = [
    ...(project.cover === null ? [] : [shareImageOf(project.cover, site.origin)]),
    ...project.gallery.map((asset) => fullImageOf(asset, site.origin)),
  ].map((image, index) => imageNode(fragment(site, project.path, `gambar-${index + 1}`), image));
  return [
    {
      '@type': 'CreativeWork',
      '@id': fragment(site, project.path, 'karya'),
      name: project.title,
      description: project.summary,
      url: absoluteUrl(site.origin, project.path),
      genre: project.categoryLabel,
      creator: { '@id': organizationId(site) },
      mainEntityOfPage: { '@id': fragment(site, project.path, 'webpage') },
      inLanguage: LANGUAGE,
      ...(project.techStack.length === 0 ? {} : { keywords: project.techStack.join(', ') }),
      image: images.map((image) => ({ '@id': String(image['@id']) })),
    },
    ...images,
  ];
}

export function pageGraph(site: GraphSite, page: PageGraphInput): Graph {
  const url = absoluteUrl(site.origin, page.path);
  const hasCrumbs = page.crumbs.length > 0;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organizationNode(site),
      imageNode(`${site.origin}/#logo`, site.logo),
      {
        '@type': 'Person',
        '@id': personId(site),
        name: site.owner,
        worksFor: { '@id': organizationId(site) },
      },
      {
        '@type': 'WebSite',
        '@id': websiteId(site),
        name: site.name,
        url: absoluteUrl(site.origin, '/'),
        publisher: { '@id': organizationId(site) },
        inLanguage: LANGUAGE,
      },
      {
        '@type': page.type ?? 'WebPage',
        '@id': fragment(site, page.path, 'webpage'),
        url,
        name: page.name,
        description: page.description,
        isPartOf: { '@id': websiteId(site) },
        inLanguage: LANGUAGE,
        ...(page.publishedAt === undefined ? {} : { datePublished: page.publishedAt }),
        ...(page.updatedAt === undefined ? {} : { dateModified: page.updatedAt }),
        ...(hasCrumbs ? { breadcrumb: { '@id': fragment(site, page.path, 'breadcrumb') } } : {}),
        ...(page.about === undefined ? {} : { mainEntity: { '@id': page.about } }),
      },
      ...(hasCrumbs ? [breadcrumbNode(site, page.crumbs)] : []),
      ...page.nodes,
    ],
  };
}

const escapes: Record<string, string> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '&': '\\u0026',
  '\u2028': '\\u2028',
  '\u2029': '\\u2029',
};

export function serializeGraph(graph: Graph): string {
  return JSON.stringify(graph).replace(/[<>&\u2028\u2029]/g, (char) => escapes[char] ?? char);
}
