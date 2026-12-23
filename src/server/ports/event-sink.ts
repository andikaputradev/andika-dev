import type { Device, EventName, VitalMetric, VitalRating } from '@/features/measurement/model';

export interface PublicEvent {
  event: EventName;
  path: string;
  service: string | null;
  source: string | null;
  device: Device;
}

export interface VitalSample {
  metric: VitalMetric;
  template: string;
  rating: VitalRating;
  value: number;
}

export interface EventSink {
  readonly active: boolean;
  record: (day: string, event: PublicEvent) => Promise<void>;
  recordVitals: (day: string, samples: readonly VitalSample[]) => Promise<void>;
}
