'use client';

import { focusField } from '@/components/admin/error-summary';
import { Panel } from '@/components/admin/page-header';
import { Badge } from '@/components/admin/badge';
import { blockingIssues, type IssueLevel, type PublishIssue } from '@/features/content/issues';
import { fieldId } from '@/lib/form';

const groups: readonly { level: IssueLevel; title: string }[] = [
  { level: 'error', title: 'Wajib diperbaiki sebelum terbit' },
  { level: 'warning', title: 'Sebaiknya diperbaiki' },
  { level: 'info', title: 'Saran' },
];

export function IssuesPanel({ issues }: Readonly<{ issues: readonly PublishIssue[] }>) {
  const blockers = blockingIssues(issues).length;
  return (
    <Panel
      title="Pemeriksaan terbit"
      actions={
        <Badge tone={blockers === 0 ? 'success' : 'warning'}>
          {blockers === 0 ? 'Siap terbit' : `${blockers} syarat kurang`}
        </Badge>
      }
    >
      <p role="status" className="sr-only">
        {blockers === 0 ? 'Semua syarat terbit terpenuhi.' : `${blockers} syarat terbit kurang.`}
      </p>
      {issues.length === 0 ? (
        <p className="text-sm text-ink-muted">Tidak ada catatan.</p>
      ) : (
        groups.map(({ level, title }) => {
          const entries = issues.filter((issue) => issue.level === level);
          if (entries.length === 0) return null;
          return (
            <div key={level} className="grid gap-2">
              <h3 className="text-sm font-bold">{title}</h3>
              <ul className="grid gap-2 text-sm">
                {entries.map((issue) => (
                  <li key={`${issue.id}-${issue.field}-${issue.message}`}>
                    <a
                      href={`#${fieldId(issue.field)}`}
                      className="underline"
                      onClick={(event) => {
                        event.preventDefault();
                        focusField(issue.field);
                      }}
                    >
                      {issue.message}
                    </a>
                    {issue.suggestion === undefined ? null : (
                      <span className="block text-ink-muted">{issue.suggestion}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          );
        })
      )}
    </Panel>
  );
}
