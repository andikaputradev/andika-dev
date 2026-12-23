export interface LeadNotice {
  deliveryId: string;
  leadId: string;
  serviceLabel: string;
  receivedAt: Date;
  adminUrl: string;
}

export type DeliveryResult = { ok: true } | { ok: false; retryable: boolean; reason: string };

export interface LeadNotifier {
  readonly channel: 'email' | 'telegram';
  notify: (notice: LeadNotice) => Promise<DeliveryResult>;
}
