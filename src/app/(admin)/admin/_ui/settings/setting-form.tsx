'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition, type ReactNode } from 'react';
import { ConfirmDialog } from '@/components/admin/confirm';
import { ErrorSummary } from '@/components/admin/error-summary';
import { useNotices } from '@/components/admin/notices';
import { Panel } from '@/components/admin/page-header';
import { useSubmit } from '@/components/admin/use-submit';
import { Button } from '@/components/ui/button';
import { fieldLabel } from '@/features/content/labels';
import { settingLabels } from '@/features/settings/labels';
import type { SettingKey, SettingValues } from '@/features/settings/registry';
import { callAction } from '@/lib/call-action';
import { createFormApi, type FormApi } from '@/lib/form';
import { formatDateTime } from '@/lib/time';
import { restoreSetting, saveSetting } from '../../_actions/settings';
import { useLeaveGuard } from '../use-leave-guard';

export interface SettingRevision {
  id: string;
  version: number;
  createdAt: Date;
}

export interface SettingFormProps<Key extends SettingKey> {
  settingKey: Key;
  initial: SettingValues[Key];
  version: number;
  revisions: readonly SettingRevision[];
  children: (form: FormApi<SettingValues[Key]>) => ReactNode;
}

export function SettingForm<Key extends SettingKey>({
  settingKey,
  initial,
  version,
  revisions,
  children,
}: SettingFormProps<Key>) {
  const router = useRouter();
  const { notify, fail } = useNotices();
  const { errors, attempt, pending, submit } = useSubmit();
  const [refreshing, startRefresh] = useTransition();
  const [restoring, setRestoring] = useState<SettingRevision | null>(null);
  const [state, setState] = useState({ version, value: initial, saved: initial });
  if (version !== state.version) setState({ version, value: initial, saved: initial });
  const dirty = state.value !== state.saved;
  const guard = useLeaveGuard(dirty);
  const busy = pending || refreshing;
  const form = createFormApi(state.value, errors, (change) => {
    setState((current) => ({ ...current, value: change(current.value) }));
  });
  const refresh = () => {
    startRefresh(() => {
      router.refresh();
    });
  };

  async function restore(revision: SettingRevision) {
    const result = await callAction(() =>
      restoreSetting({ key: settingKey, version, revisionId: revision.id }),
    );
    setRestoring(null);
    if (result.ok) {
      notify(`Versi ${revision.version} dipulihkan sebagai versi baru.`);
      refresh();
    } else {
      fail(result.error);
    }
  }

  const older = revisions.filter((revision) => revision.version !== version);
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      {guard}
      <form
        noValidate
        aria-label={settingLabels[settingKey]}
        className="grid gap-5 rounded-lg border-2 border-line-soft bg-surface p-4"
        onSubmit={(event) => {
          event.preventDefault();
          void submit(
            () => saveSetting({ key: settingKey, version, value: state.value }),
            () => {
              setState((current) => ({ ...current, saved: current.value }));
              notify(`${settingLabels[settingKey]} disimpan.`);
              refresh();
            },
          );
        }}
      >
        <h2 className="text-lg font-bold">{settingLabels[settingKey]}</h2>
        <ErrorSummary errors={errors} focusKey={attempt} labels={fieldLabel} />
        {children(form)}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={busy}>
            {busy ? 'Menyimpan' : 'Simpan pengaturan'}
          </Button>
          <p role="status" className="text-sm text-ink-muted">
            {dirty ? 'Ada perubahan yang belum disimpan' : ''}
          </p>
        </div>
      </form>
      <Panel title="Riwayat versi">
        {older.length === 0 ? (
          <p className="text-sm text-ink-muted">Belum ada versi lama.</p>
        ) : (
          <ul className="grid gap-2">
            {older.map((revision) => (
              <li key={revision.id} className="flex items-center justify-between gap-2 text-sm">
                <span>
                  <span className="font-semibold">Versi {revision.version}</span>
                  <span className="block text-ink-muted">{formatDateTime(revision.createdAt)}</span>
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={busy || dirty}
                  aria-label={`Pulihkan versi ${revision.version}`}
                  onClick={() => {
                    setRestoring(revision);
                  }}
                >
                  Pulihkan
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <ConfirmDialog
        open={restoring !== null}
        title={`Pulihkan versi ${restoring?.version ?? ''}?`}
        description="Isi versi itu menjadi versi terbaru. Versi sekarang tetap ada di riwayat."
        confirmLabel="Pulihkan"
        onClose={() => {
          setRestoring(null);
        }}
        onConfirm={() => {
          if (restoring !== null) void restore(restoring);
        }}
      />
    </div>
  );
}
