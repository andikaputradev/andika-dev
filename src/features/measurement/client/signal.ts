import type { EventName } from '../model';

export interface SignalDetail {
  event: EventName;
  service: string | null;
}

export const SIGNAL = 'ukur';

export function signal(event: EventName, service: string | null = null): void {
  document.dispatchEvent(new CustomEvent<SignalDetail>(SIGNAL, { detail: { event, service } }));
}
