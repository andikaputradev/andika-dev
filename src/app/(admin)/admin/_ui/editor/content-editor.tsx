'use client';

import type { ComponentType } from 'react';
import { StatusBadge } from '@/components/admin/badge';
import { ErrorSummary } from '@/components/admin/error-summary';
import { PageHeader, Panel } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { entityInfo } from '@/features/content/entities';
import { fieldLabel } from '@/features/content/labels';
import type { ContentEntity } from '@/lib/routes';
import { formatDateTime } from '@/lib/time';
import { MediaLibraryProvider } from '../media/media-context';
import { EditorSettingsProvider } from '../rich-text/presets';
import { useLeaveGuard } from '../use-leave-guard';
import { ConflictDialog } from './conflict-dialog';
import { IssuesPanel } from './issues-panel';
import { PublishPanel } from './publish-panel';
import { RevisionsPanel } from './revisions-panel';
import type { EditorPageProps, FieldsProps } from './types';
import { useContentEditor } from './use-content-editor';

interface ContentEditorProps<Entity extends ContentEntity> extends EditorPageProps<Entity> {
  entity: Entity;
  keepBackup: boolean;
  titleOf: (value: FieldsProps<Entity>['form']['value']) => string;
  fields: ComponentType<FieldsProps<Entity>>;
  seo?: ComponentType<FieldsProps<Entity> & Pick<EditorPageProps<Entity>, 'site'>>;
}

export function ContentEditor<Entity extends ContentEntity>({
  entity,
  keepBackup,
  titleOf,
  fields: Fields,
  seo: Seo,
  record: initialRecord,
  initial,
  issues,
  choices,
  site,
  presets,
  media,
  videoEnabled,
}: ContentEditorProps<Entity>) {
  const info = entityInfo[entity];
  const editor = useContentEditor({ entity, initial, record: initialRecord, issues, keepBackup });
  const guard = useLeaveGuard(editor.dirty && editor.pending !== 'created');
  const { record, form, conflict, backup, trashed } = editor;
  const title = record === null ? `Tambah ${info.label}` : titleOf(record.input);

  return (
    <MediaLibraryProvider initial={media} videoEnabled={videoEnabled}>
      <EditorSettingsProvider presets={presets} readOnly={trashed}>
        <PageHeader
          title={title}
          crumbs={[{ label: info.plural, href: info.adminPath }]}
          badge={
            record === null ? undefined : <StatusBadge status={record.status} trashed={trashed} />
          }
        />
        {backup === null ? null : (
          <Panel title="Ada cadangan yang belum tersimpan">
            <p>
              Peramban ini menyimpan isian dari {formatDateTime(new Date(backup.savedAt))} yang
              belum masuk ke server.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button type="button" onClick={editor.useBackup}>
                Pakai cadangan
              </Button>
              <Button type="button" variant="outline" onClick={editor.discardBackup}>
                Buang cadangan
              </Button>
            </div>
          </Panel>
        )}
        <form
          noValidate
          aria-label={`Formulir ${info.label}`}
          onSubmit={(event) => {
            event.preventDefault();
            void editor.save({ kind: 'save' });
          }}
          className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
        >
          <fieldset
            disabled={trashed || editor.pending === 'created'}
            className="grid min-w-0 gap-6"
          >
            <legend className="sr-only">Isian {info.label}</legend>
            <ErrorSummary errors={editor.errors} labels={fieldLabel} focusKey={editor.attempt} />
            <Fields form={form} record={record} choices={choices} />
            {Seo === undefined ? null : (
              <Seo form={form} record={record} choices={choices} site={site} />
            )}
          </fieldset>
          <div className="grid min-w-0 gap-6">
            <PublishPanel
              entity={entity}
              record={record}
              dirty={editor.dirty}
              pending={editor.pending}
              saveStatus={editor.saveStatus}
              scheduleErrors={editor.errors['scheduleAt']}
              onSave={(intent) => {
                void editor.save(intent);
              }}
              onChange={(change) => {
                void editor.change(change);
              }}
            />
            {trashed ? null : <IssuesPanel issues={editor.issues} />}
            {record === null || !info.revisioned ? null : (
              <RevisionsPanel
                entity={entity}
                record={record}
                dirty={editor.dirty}
                pending={editor.pending !== null}
                onRestore={editor.restoreVersion}
              />
            )}
          </div>
        </form>
        {conflict.message === null ? null : (
          <ConflictDialog
            message={conflict.message}
            value={editor.value}
            loadLatest={conflict.loadLatest}
            onUseLatest={conflict.useLatest}
            onKeepMine={conflict.keepMine}
            onClose={conflict.dismiss}
          />
        )}
        {guard}
      </EditorSettingsProvider>
    </MediaLibraryProvider>
  );
}
