'use client';

import { useState } from 'react';
import { Dialog } from '@/components/admin/dialog';
import { useNotices } from '@/components/admin/notices';
import { Panel } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import type { FieldChange } from '@/features/content/diff';
import { MAX_REVISIONS } from '@/features/content/entities';
import type { ContentRecord } from '@/features/content/record';
import { callAction } from '@/lib/call-action';
import type { ContentEntity } from '@/lib/routes';
import { formatDateTime } from '@/lib/time';
import { compareRevision } from '../../_actions/content';
import { DiffView } from './diff-view';

interface Comparison {
  revisionId: string;
  version: number;
  changes: FieldChange[];
}

export function RevisionsPanel({
  entity,
  record,
  dirty,
  pending,
  onRestore,
}: Readonly<{
  entity: ContentEntity;
  record: ContentRecord;
  dirty: boolean;
  pending: boolean;
  onRestore: (revisionId: string) => Promise<boolean>;
}>) {
  const { fail } = useNotices();
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const older = record.revisions.filter((revision) => revision.version !== record.version);

  async function compare(revisionId: string) {
    const result = await callAction(() => compareRevision({ entity, id: record.id, revisionId }));
    if (result.ok) setComparison({ revisionId, ...result.data });
    else fail(result.error);
  }

  return (
    <Panel title="Riwayat versi">
      {older.length === 0 ? (
        <p className="text-sm text-ink-muted">Belum ada versi lama.</p>
      ) : (
        <ul className="grid max-h-72 gap-2 overflow-y-auto">
          {older.map((revision) => (
            <li key={revision.id} className="flex items-center justify-between gap-2">
              <span className="text-sm">
                <span className="font-semibold">Versi {revision.version}</span>
                <span className="block text-ink-muted">{formatDateTime(revision.createdAt)}</span>
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                aria-label={`Bandingkan versi ${revision.version}`}
                onClick={() => {
                  void compare(revision.id);
                }}
              >
                Bandingkan
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-ink-muted">Menyimpan paling banyak {MAX_REVISIONS} versi.</p>
      {comparison === null ? null : (
        <Dialog
          open
          size="wide"
          title={`Versi ${comparison.version} dan versi sekarang`}
          description={dirty ? 'Simpan perubahan dahulu sebelum memulihkan versi lama.' : undefined}
          onClose={() => {
            setComparison(null);
          }}
          footer={
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setComparison(null);
                }}
              >
                Tutup
              </Button>
              <Button
                type="button"
                disabled={dirty || pending || comparison.changes.length === 0}
                onClick={() => {
                  void onRestore(comparison.revisionId).then((restored) => {
                    if (restored) setComparison(null);
                  });
                }}
              >
                Pulihkan versi {comparison.version}
              </Button>
            </>
          }
        >
          <DiffView
            changes={comparison.changes}
            beforeLabel={`Versi ${comparison.version}`}
            afterLabel="Versi sekarang"
          />
        </Dialog>
      )}
    </Panel>
  );
}
