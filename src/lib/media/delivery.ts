import { FAKE_CLOUD_NAME } from './fake-cloud';
import {
  deliveryWidths,
  FORMAT_SUFFIX,
  transformationName,
  type DeliveryWidth,
  type ImageShape,
  type TransformationName,
} from './transformations';

export interface DeliverableAsset {
  publicId: string;
  version: number;
}

const FAKE_BASE = '/api/test/media-file';

export function deliveryBase(cloudName: string): string {
  return cloudName === FAKE_CLOUD_NAME
    ? FAKE_BASE
    : `https://res.cloudinary.com/${encodeURIComponent(cloudName)}`;
}

export function encodePublicId(publicId: string): string {
  return publicId.split('/').map(encodeURIComponent).join('/');
}

export function deliveryUrl(
  cloudName: string,
  asset: DeliverableAsset,
  transformation: TransformationName,
): string {
  const path = `image/upload/t_${transformation}/${FORMAT_SUFFIX}/v${asset.version}`;
  return `${deliveryBase(cloudName)}/${path}/${encodePublicId(asset.publicId)}`;
}

export function nearestWidth(requested: number): DeliveryWidth {
  return deliveryWidths.find((width) => width >= requested) ?? 1600;
}

export function loaderUrl(
  cloudName: string,
  asset: DeliverableAsset,
  shape: ImageShape,
  requestedWidth: number,
): string {
  return deliveryUrl(cloudName, asset, transformationName(shape, nearestWidth(requestedWidth)));
}
