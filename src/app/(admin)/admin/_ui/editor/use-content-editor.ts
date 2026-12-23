'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNotices } from '@/components/admin/notices';
import { useIsClient } from '@/components/theme/use-is-client';
import { sameValue } from '@/features/content/diff';
import { entityInfo } from '@/features/content/entities';
import type { ContentInputs } from '@/features/content/inputs';
import type { PublishIssue } from '@/features/content/issues';
import { mergeSaved } from '@/features/content/merge';
import type { ContentRecord } from '@/features/content/record';
import type { ActionResult } from '@/lib/action-result';
import { callAction } from '@/lib/call-action';
import { createFormApi, type FieldErrors, type FormApi } from '@/lib/form';
import type { ContentEntity } from '@/lib/routes';
import { formatTime } from '@/lib/time';
import {
  checkContent,
  currentContent,
  restoreRevision,
  saveContent,
  transitionContent,
} from '../../_actions/content';
import {
  dropDraftBackup,
  readDraftBackup,
  writeDraftBackup,
  type DraftBackup,
} from '../draft-backup';

export type EditorIntent = { kind: 'save' } | { kind: 'publish' } | { kind: 'schedule'; at: Date };
export type EditorChange = { kind: 'withdraw' } | { kind: 'trash' } | { kind: 'restore' };

interface EditorOptions<Entity extends ContentEntity> {
  entity: Entity;
  initial: ContentInputs[Entity];
  record: ContentRecord<Entity> | null;
  issues: readonly PublishIssue[];
  keepBackup: boolean;
}

type Saved = ActionResult<{ notices: string[]; record: ContentRecord }>;

const AUTOSAVE_MS = 20_000;
const BACKUP_MS = 1000;
const CHECK_MS = 1200;

const successMessages: Record<EditorIntent['kind'] | EditorChange['kind'], string> = {
  save: 'Perubahan disimpan.',
  publish: 'Konten diterbitkan.',
  schedule: 'Jadwal terbit disimpan.',
  withdraw: 'Konten ditarik ke draf.',
  trash: 'Konten dipindahkan ke sampah.',
  restore: 'Konten dipulihkan sebagai draf.',
};

export function useContentEditor<Entity extends ContentEntity>({
  entity,
  initial,
  record: firstRecord,
  issues: firstIssues,
  keepBackup,
}: EditorOptions<Entity>) {
  type Input = ContentInputs[Entity];
  const { notify, fail } = useNotices();
  const router = useRouter();
  const isClient = useIsClient();
  const [record, setRecord] = useState(firstRecord);
  const [value, setValue] = useState<Input>(firstRecord?.input ?? initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState('');
  const [issues, setIssues] = useState(firstIssues);
  const [conflict, setConflict] = useState<string | null>(null);
  const [autosaveFailures, setAutosaveFailures] = useState(0);
  const [backupHandled, setBackupHandled] = useState(false);
  const busy = useRef(false);
  const autosaving = useRef<Promise<boolean> | null>(null);
  const latest = useRef(firstRecord);

  const adopt = useCallback((next: ContentRecord<Entity>) => {
    latest.current = next;
    setRecord(next);
  }, []);

  const claim = useCallback(async (label: string): Promise<boolean> => {
    if (busy.current) return false;
    busy.current = true;
    setPending(label);
    await autosaving.current;
    return true;
  }, []);

  const release = useCallback(() => {
    busy.current = false;
    setPending(null);
  }, []);

  const baseline = record?.input ?? initial;
  const dirty = useMemo(() => !sameValue(value, baseline), [value, baseline]);
  const id = record?.id ?? null;
  const trashed = record !== null && record.deletedAt !== null;

  const update = useCallback((change: (current: Input) => Input) => {
    setValue(change);
  }, []);
  const form: FormApi<Input> = createFormApi<Input>(value, errors, update);

  const backup = useMemo<DraftBackup | null>(() => {
    if (!isClient || !keepBackup) return null;
    const stored = readDraftBackup(entity, firstRecord?.id ?? null);
    return stored !== null && !sameValue(stored.input, firstRecord?.input ?? initial)
      ? stored
      : null;
  }, [isClient, keepBackup, entity, firstRecord, initial]);
  const offeredBackup = backupHandled ? null : backup;

  const accept = useCallback(
    (saved: ContentRecord, sent: Input | null) => {
      const next = saved as ContentRecord<Entity>;
      adopt(next);
      setIssues(next.issues);
      setErrors({});
      setValue((current) => (sent === null ? next.input : mergeSaved(current, sent, next.input)));
      dropDraftBackup(entity, next.id);
      dropDraftBackup(entity, null);
      setBackupHandled(true);
    },
    [adopt, entity],
  );

  const persist = useCallback(
    async (intent: EditorIntent, autosave: boolean): Promise<boolean> => {
      const sent = value;
      const result: Saved = await callAction(() =>
        saveContent({
          entity,
          id,
          version: latest.current?.version ?? null,
          input: sent,
          intent,
          autosave,
        }),
      );
      if (!autosave) release();
      if (result.ok) {
        if (id === null) {
          setSaveStatus('Tersimpan, membuka halaman sunting');
          setValue(baseline);
          dropDraftBackup(entity, null);
          setBackupHandled(true);
          setPending('created');
          notify(successMessages[intent.kind]);
          for (const notice of result.data.notices) notify(notice);
          router.replace(`${entityInfo[entity].adminPath}/${result.data.record.id}` as Route);
          return true;
        }
        accept(result.data.record, sent);
        setAutosaveFailures(0);
        setSaveStatus(
          `${autosave ? 'Tersimpan otomatis' : 'Tersimpan'} pukul ${formatTime(new Date())}`,
        );
        if (!autosave) notify(successMessages[intent.kind]);
        for (const notice of result.data.notices) notify(notice);
        return true;
      }
      const { error } = result;
      if (error.code === 'CONFLICT') {
        setConflict(error.message);
        setSaveStatus('Belum tersimpan: konten berubah di tempat lain');
        return false;
      }
      if (autosave) {
        const retrying = error.code === 'INTERNAL';
        if (retrying) setAutosaveFailures((count) => count + 1);
        setSaveStatus(
          error.code === 'VALIDATION'
            ? 'Belum tersimpan otomatis: ada isian yang belum valid'
            : `Belum tersimpan otomatis. ${error.message}${retrying ? ' Dicoba lagi otomatis.' : ''}`,
        );
        return false;
      }
      setSaveStatus('Belum tersimpan');
      if (error.fieldErrors === undefined) fail(error);
      else {
        setErrors(error.fieldErrors);
        setAttempt((count) => count + 1);
      }
      return false;
    },
    [accept, baseline, entity, fail, id, notify, release, router, value],
  );

  const save = useCallback(
    async (intent: EditorIntent, autosave = false): Promise<boolean> => {
      if (!autosave) return (await claim(intent.kind)) && persist(intent, false);
      if (busy.current || autosaving.current !== null) return false;
      setSaveStatus('Menyimpan otomatis');
      const run = persist(intent, true);
      autosaving.current = run;
      try {
        return await run;
      } finally {
        autosaving.current = null;
      }
    },
    [claim, persist],
  );

  const change = useCallback(
    async (next: EditorChange): Promise<boolean> => {
      if (record === null || !(await claim(next.kind))) return false;
      const version = latest.current?.version ?? record.version;
      const result: Saved = await callAction(() =>
        transitionContent({ entity, id: record.id, version, change: next }),
      );
      release();
      if (!result.ok) {
        if (result.error.code === 'CONFLICT') setConflict(result.error.message);
        else fail(result.error);
        return false;
      }
      accept(result.data.record, null);
      notify(successMessages[next.kind]);
      for (const notice of result.data.notices) notify(notice);
      return true;
    },
    [accept, claim, entity, fail, notify, record, release],
  );

  const restoreVersion = useCallback(
    async (revisionId: string): Promise<boolean> => {
      if (record === null || !(await claim('revision'))) return false;
      const version = latest.current?.version ?? record.version;
      const result: Saved = await callAction(() =>
        restoreRevision({ entity, id: record.id, version, revisionId }),
      );
      release();
      if (!result.ok) {
        if (result.error.code === 'CONFLICT') setConflict(result.error.message);
        else if (result.error.fieldErrors === undefined) fail(result.error);
        else fail(Object.values(result.error.fieldErrors).flat().join(' '));
        return false;
      }
      accept(result.data.record, null);
      notify('Versi lama dipulihkan sebagai versi baru.');
      return true;
    },
    [accept, claim, entity, fail, notify, record, release],
  );

  const loadLatest = useCallback(async (): Promise<ContentRecord<Entity> | null> => {
    if (id === null) return null;
    const result = await callAction(() => currentContent({ entity, id }));
    if (!result.ok) {
      fail(result.error);
      return null;
    }
    return result.data as ContentRecord<Entity>;
  }, [entity, fail, id]);

  const conflictActions = {
    message: conflict,
    loadLatest,
    useLatest: (latest: ContentRecord<Entity>) => {
      accept(latest, null);
      setConflict(null);
      setSaveStatus('Memuat versi terbaru');
    },
    keepMine: (theirs: ContentRecord<Entity>) => {
      adopt(theirs);
      setConflict(null);
      setSaveStatus('Versi Anda dipertahankan. Simpan untuk menggantikan versi terbaru.');
    },
    dismiss: () => {
      setConflict(null);
    },
  };

  const canAutosave =
    dirty && record !== null && !trashed && record.status === 'draft' && conflict === null;
  useEffect(() => {
    if (!canAutosave) return;
    const run = () => {
      void save({ kind: 'save' }, true);
    };
    const timer = setTimeout(run, AUTOSAVE_MS);
    if (autosaveFailures > 0) window.addEventListener('online', run);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('online', run);
    };
  }, [autosaveFailures, canAutosave, save]);

  useEffect(() => {
    if (!keepBackup || !dirty) return;
    const timer = setTimeout(() => {
      writeDraftBackup(entity, id, {
        savedAt: Date.now(),
        version: record?.version ?? null,
        input: value,
      });
    }, BACKUP_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [dirty, entity, id, keepBackup, record?.version, value]);

  useEffect(() => {
    if (!dirty) return;
    let active = true;
    const timer = setTimeout(() => {
      void callAction(() => checkContent({ entity, id, input: value })).then((result) => {
        if (active && result.ok) setIssues(result.data);
      });
    }, CHECK_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [dirty, entity, id, value]);

  return {
    record,
    value,
    form,
    errors,
    attempt,
    pending,
    dirty,
    trashed,
    issues,
    saveStatus,
    save,
    change,
    restoreVersion,
    conflict: conflictActions,
    backup: offeredBackup,
    useBackup: () => {
      if (offeredBackup === null) return;
      setValue({ ...baseline, ...(offeredBackup.input as Partial<Input>) });
      setBackupHandled(true);
    },
    discardBackup: () => {
      dropDraftBackup(entity, id);
      setBackupHandled(true);
    },
  };
}
