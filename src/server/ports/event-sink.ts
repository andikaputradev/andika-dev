export interface PublicEvent {
  event: string;
  path: string;
  service: string | null;
  source: string | null;
  device: 'mobile' | 'desktop';
}

export interface EventSink {
  record: (event: PublicEvent) => Promise<{ recorded: boolean }>;
}
