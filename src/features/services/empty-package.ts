import type { PackageInput } from './schemas';

export function emptyPackage(): PackageInput {
  return {
    id: null,
    name: '',
    slug: '',
    audience: '',
    outcome: '',
    features: [],
    durationText: null,
    revisionCount: null,
    isFeatured: false,
    priceMinIdr: null,
    priceMaxIdr: null,
    priceUnit: 'per_project',
    priceOnRequest: false,
    active: true,
  };
}
