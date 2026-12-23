import type { SiteSettingsDto } from '@/features/content/dto';
import type { ImageAsset } from '@/components/media/cloudinary-image';
import { publicCloudName } from '@/config/public-env';
import { siteConfig } from '@/config/site';
import type { BusinessSchemaType } from '@/features/settings/model';
import { deliveryUrl, loaderUrl } from '@/lib/media/delivery';
import { heightFor, type ImageShape } from '@/lib/media/transformations';

const SHARE_WIDTH = 1600;

export interface ShareImage {
  url: string;
  width: number;
  height: number;
  alt: string;
}

export interface SiteContext {
  origin: string;
  indexing: boolean;
  name: string;
  owner: string;
  titleSuffix: string;
  description: string;
  logo: ShareImage;
  shareImage: ShareImage | null;
  telephone: string;
  email: string;
  serviceArea: string;
  address: string | null;
  schemaType: BusinessSchemaType;
  sameAs: string[];
}

export function fullImageOf(asset: ImageAsset, origin: string): ShareImage {
  const path = deliveryUrl(
    publicCloudName,
    { publicId: asset.publicId, version: asset.cldVersion },
    `site_fit_${SHARE_WIDTH}`,
  );
  const natural = asset.width ?? SHARE_WIDTH;
  const width = Math.min(natural, SHARE_WIDTH);
  const height = asset.height ?? heightFor('16x9', natural);
  return {
    url: new URL(path, origin).toString(),
    width,
    height: Math.round((height * width) / natural),
    alt: asset.altText ?? '',
  };
}

export function shareImageOf(asset: ImageAsset, origin: string): ShareImage {
  const path = deliveryUrl(
    publicCloudName,
    { publicId: asset.publicId, version: asset.cldVersion },
    `site_191x100_${SHARE_WIDTH}`,
  );
  return {
    url: new URL(path, origin).toString(),
    width: SHARE_WIDTH,
    height: heightFor('191x100', SHARE_WIDTH),
    alt: asset.altText ?? '',
  };
}

export function pageImageUrl(asset: ImageAsset, shape: ImageShape, origin: string): string {
  const path = loaderUrl(
    publicCloudName,
    { publicId: asset.publicId, version: asset.cldVersion },
    shape,
    SHARE_WIDTH,
  );
  return new URL(path, origin).toString();
}

export function siteContext(
  settings: SiteSettingsDto,
  siteUrl: string,
  indexing: boolean,
): SiteContext {
  const { brand, contact, social, publication, seo_defaults: defaults, shareImage } = settings;
  const { origin } = new URL(siteUrl);
  const logo = {
    url: `${origin}/brand/icon-512.png`,
    width: 512,
    height: 512,
    alt: `Logo ${brand.name}`,
  };
  const address = publication.publicAddressVisible ? contact.address : null;
  return {
    origin,
    indexing,
    name: brand.name,
    owner: brand.owner,
    titleSuffix: defaults.titleSuffix ?? ` | ${brand.name}`,
    description: defaults.description ?? siteConfig.description,
    logo,
    shareImage: shareImage === null ? null : shareImageOf(shareImage, origin),
    telephone: `+${contact.whatsapp}`,
    email: contact.email,
    serviceArea: contact.serviceArea,
    address,
    schemaType: address === null ? 'Organization' : publication.businessSchemaType,
    sameAs: social.links.map((link) => link.url),
  };
}
