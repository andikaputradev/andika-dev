import type { DeliveryResult } from './lead-notifier';

export interface SearchNotifier {
  notify: (urls: readonly string[]) => Promise<DeliveryResult>;
}
