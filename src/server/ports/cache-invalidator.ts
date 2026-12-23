export interface CacheInvalidator {
  invalidate: (tags: readonly string[]) => void;
}
