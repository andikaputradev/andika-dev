import type { DeliveryResult } from './lead-notifier';

export interface SearchNotifier {
  readonly active: boolean;
  notify: (urls: readonly string[]) => Promise<DeliveryResult>;
}
