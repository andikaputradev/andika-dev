import 'server-only';
import { getContainer } from '@/server/app-container';
import type { ContactFormDto } from '@/server/services/lead-intake-service';

export type { ContactFormDto } from '@/server/services/lead-intake-service';

export function getContactForm(): Promise<ContactFormDto | null> {
  return getContainer().services.leadIntake.form();
}
