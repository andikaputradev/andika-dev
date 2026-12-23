'use client';

import { useEffect, useState } from 'react';
import { TextField } from '@/components/admin/fields';
import { entityInfo } from '@/features/content/entities';
import { callAction } from '@/lib/call-action';
import { contentEntities } from '@/lib/routes';
import { searchLinkTargets } from '../../_actions/content';

interface LinkTarget {
  path: string;
  title: string;
  kind: string;
}

const SEARCH_MS = 300;

function kindLabel(kind: string): string {
  const entity = contentEntities.find((name) => name === kind);
  return entity === undefined ? kind : entityInfo[entity].label;
}

export function InternalLinkSearch({ onPick }: Readonly<{ onPick: (target: LinkTarget) => void }>) {
  const [term, setTerm] = useState('');
  const [targets, setTargets] = useState<readonly LinkTarget[] | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      void callAction(() => searchLinkTargets({ q: term })).then((result) => {
        if (!active) return;
        setTargets(result.ok ? result.data : []);
        setMessage(result.ok ? '' : result.error.message);
      });
    }, SEARCH_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [term]);

  return (
    <div className="grid gap-3">
      <TextField
        name="cari-halaman"
        label="Cari halaman atau konten terbit"
        type="search"
        value={term}
        errors={undefined}
        onChange={setTerm}
      />
      <p role="status" className="text-sm text-ink-muted">
        {message !== '' ? message : targets === null ? 'Mencari' : `${targets.length} hasil`}
      </p>
      {targets === null || targets.length === 0 ? null : (
        <ul aria-label="Hasil pencarian halaman" className="grid max-h-60 gap-1 overflow-y-auto">
          {targets.map((target) => (
            <li key={target.path}>
              <button
                type="button"
                onClick={() => {
                  onPick(target);
                }}
                className="grid min-h-11 w-full rounded-md border-2 border-line-soft px-3 py-1 text-start hover:border-action"
              >
                <span className="font-semibold">{target.title}</span>
                <span className="text-sm break-all text-ink-muted">
                  {kindLabel(target.kind)}, {target.path}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
