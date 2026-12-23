import type { Metadata, Route } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Badge } from '@/components/admin/badge';
import { PageHeader, Panel } from '@/components/admin/page-header';
import { settingLabels } from '@/features/settings/labels';
import { settingKeys, type SettingKey } from '@/features/settings/registry';
import { cn } from '@/lib/utils';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';
import {
  BrandSection,
  ContactSection,
  PublicationSection,
  SeoDefaultsSection,
  SocialSection,
  TemplatesSection,
} from '../../_ui/settings/sections';

export const metadata: Metadata = { title: 'Pengaturan' };

const stageLabels = {
  'coming-soon': 'Segera hadir',
  preview: 'Pratinjau',
  live: 'Tayang',
} as const;

async function renderSection(key: SettingKey): Promise<ReactNode> {
  const { config, services } = getContainer();
  const [entries, history] = await Promise.all([
    services.settings.entries(),
    services.settings.revisions(key),
  ]);
  const revisions = history.map(({ id, version, createdAt }) => ({ id, version, createdAt }));
  switch (key) {
    case 'brand': {
      const { value, version } = entries.brand;
      return <BrandSection initial={value} version={version} revisions={revisions} />;
    }
    case 'contact': {
      const { value, version } = entries.contact;
      return <ContactSection initial={value} version={version} revisions={revisions} />;
    }
    case 'social': {
      const { value, version } = entries.social;
      return <SocialSection initial={value} version={version} revisions={revisions} />;
    }
    case 'whatsapp_templates': {
      const { value, version } = entries.whatsapp_templates;
      return <TemplatesSection initial={value} version={version} revisions={revisions} />;
    }
    case 'seo_defaults': {
      const { value, version } = entries.seo_defaults;
      const media = value.ogMediaId === null ? [] : await services.media.byIds([value.ogMediaId]);
      return (
        <SeoDefaultsSection
          initial={value}
          version={version}
          revisions={revisions}
          media={media}
          videoEnabled={config.media.videoEnabled}
        />
      );
    }
    case 'publication': {
      const { value, version } = entries.publication;
      return <PublicationSection initial={value} version={version} revisions={revisions} />;
    }
  }
}

export default async function SettingsPage({ searchParams }: PageProps<'/admin/pengaturan'>) {
  await requireOwner();
  const { bagian } = await searchParams;
  const current = settingKeys.find((key) => key === bagian) ?? 'brand';
  const { config } = getContainer();
  return (
    <>
      <PageHeader title="Pengaturan" />
      <nav aria-label="Bagian pengaturan">
        <ul className="flex flex-wrap gap-2">
          {settingKeys.map((key) => (
            <li key={key}>
              <Link
                href={`/admin/pengaturan?bagian=${key}` as Route}
                aria-current={key === current ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-11 items-center rounded-md border-2 px-3 font-semibold no-underline',
                  key === current ? 'border-ink bg-ink text-page' : 'border-line text-ink',
                )}
              >
                {settingLabels[key]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div key={current}>{await renderSection(current)}</div>
      <Panel title="Status situs">
        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2">
          <dt className="text-ink-muted">Tahap situs</dt>
          <dd>
            <Badge>{stageLabels[config.siteStage]}</Badge>
          </dd>
          <dt className="text-ink-muted">Pengindeksan mesin pencari</dt>
          <dd>
            <Badge tone={config.siteIndexing === 'enabled' ? 'success' : 'warning'}>
              {config.siteIndexing === 'enabled' ? 'Dibuka' : 'Ditutup'}
            </Badge>
          </dd>
        </dl>
        <p className="text-sm text-ink-muted">
          Keduanya hanya dapat diubah lewat variabel lingkungan SITE_STAGE dan SITE_INDEXING di
          Vercel, lalu perlu penerbitan ulang.
        </p>
      </Panel>
    </>
  );
}
