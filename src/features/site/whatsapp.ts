import type { ServiceCategory } from '@/features/content/entities';
import { replyLink } from '@/features/leads/model';
import type { SettingValues } from '@/features/settings/registry';

export type ContactSettings = Pick<SettingValues, 'brand' | 'contact' | 'whatsapp_templates'>;

const FALLBACK_KEY = 'umum';

export function whatsappHref(settings: ContactSettings, message: string): string {
  const href = replyLink(settings.contact.whatsapp, message);
  if (href === null) throw new Error('Nomor WhatsApp pada pengaturan tidak sah');
  return href;
}

function templateMessage(settings: ContactSettings, key: string): string {
  const { items } = settings.whatsapp_templates;
  const template =
    items.find((item) => item.key === key) ?? items.find((item) => item.key === FALLBACK_KEY);
  return template?.message ?? `Halo ${settings.brand.name}, saya ingin bertanya.`;
}

export function templateHref(settings: ContactSettings, key: string): string {
  return whatsappHref(settings, templateMessage(settings, key));
}

export function serviceHref(
  settings: ContactSettings,
  service: { name: string; category: ServiceCategory },
): string {
  const template = settings.whatsapp_templates.items.find(
    (item) => item.serviceCategory === service.category,
  );
  return whatsappHref(
    settings,
    template?.message ?? `Halo ${settings.brand.name}, saya ingin tanya layanan ${service.name}.`,
  );
}

export function packageHref(settings: ContactSettings, packageName: string): string {
  return whatsappHref(
    settings,
    `Halo ${settings.brand.name}, saya tertarik dengan paket ${packageName}.`,
  );
}

export function presetHref(settings: ContactSettings, preset: string): string | null {
  const template = settings.whatsapp_templates.items.find((item) => item.key === preset);
  return template === undefined ? null : replyLink(settings.contact.whatsapp, template.message);
}
