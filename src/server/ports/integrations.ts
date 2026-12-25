import type { EventSink } from './event-sink';
import type { LeadNotifier } from './lead-notifier';
import type { SearchNotifier } from './search-notifier';
import type { TurnstileVerifier } from './turnstile-verifier';

export interface Integrations {
  leadNotifiers: readonly LeadNotifier[];
  searchNotifier: SearchNotifier;
  turnstile: TurnstileVerifier;
  events: EventSink;
}
