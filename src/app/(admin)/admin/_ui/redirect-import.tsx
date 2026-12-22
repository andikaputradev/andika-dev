'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Badge } from '@/components/admin/badge';
import { controlClass, Field } from '@/components/admin/fields';
import { useNotices } from '@/components/admin/notices';
import { Panel } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { MAX_CSV_ROWS } from '@/features/redirects/domain';
import { callAction } from '@/lib/call-action';
import { cn } from '@/lib/utils';
import { importRedirects, previewRedirectImport } from '../_actions/redirects';

interface Preview {
  rows: {
    line: number;
    from: string;
    to: string | null;
    code: number;
    problem: string | null;
    note: string | null;
  }[];
  errors: string[];
  valid: number;
}

export function RedirectImport() {
  const router = useRouter();
  const { notify, fail } = useNotices();
  const [source, setSource] = useState('');
  const [preview, setPreview] = useState<Preview | null>(null);
  const [problem, setProblem] = useState<string[] | undefined>();
  const [pending, setPending] = useState(false);

  async function read(file: File | undefined) {
    setPreview(null);
    setProblem(undefined);
    if (file === undefined) return;
    if (file.size > 300_000) {
      setProblem(['berkas lebih besar dari 300 KB']);
      return;
    }
    const text = await file.text();
    setSource(text);
    setPending(true);
    const result = await callAction(() => previewRedirectImport({ source: text }));
    setPending(false);
    if (result.ok) setPreview(result.data);
    else setProblem([result.error.message]);
  }

  async function apply() {
    setPending(true);
    const result = await callAction(() => importRedirects({ source }));
    setPending(false);
    if (result.ok) {
      notify(`${result.data.imported} redirect diimpor.`);
      setPreview(null);
      router.refresh();
    } else {
      fail(result.error);
    }
  }

  return (
    <Panel title="Impor CSV">
      <Field
        name="csv"
        label="Berkas CSV"
        hint={`Kolom: dari, ke, kode. Maksimal ${MAX_CSV_ROWS} baris. Tidak ada yang tersimpan sebelum tombol impor ditekan.`}
        errors={problem}
      >
        {(control) => (
          <input
            {...control}
            type="file"
            accept=".csv,text/csv"
            className={cn(controlClass, 'h-auto py-2')}
            onChange={(event) => {
              void read(event.target.files?.[0]);
            }}
          />
        )}
      </Field>
      <p role="status" className="text-sm">
        {pending
          ? 'Memeriksa berkas'
          : preview === null
            ? ''
            : `${preview.valid} dari ${preview.rows.length} baris siap diimpor.`}
      </p>
      {preview === null ? null : (
        <>
          {preview.errors.length === 0 ? null : (
            <ul className="list-disc ps-5 text-danger">
              {preview.errors.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          )}
          <div
            role="region"
            aria-label="Pratinjau impor"
            tabIndex={0}
            className="max-h-96 overflow-auto rounded-md border-2 border-line-soft"
          >
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b-2 border-line text-start">
                  {['Baris', 'Asal', 'Tujuan', 'Kode', 'Hasil'].map((label) => (
                    <th key={label} scope="col" className="px-3 py-2 text-start">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.rows.map((row) => (
                  <tr key={row.line} className="border-b border-line-soft">
                    <td className="px-3 py-2">{row.line}</td>
                    <td className="px-3 py-2 break-all">{row.from}</td>
                    <td className="px-3 py-2 break-all">{row.to ?? 'Tanpa tujuan'}</td>
                    <td className="px-3 py-2">{row.code}</td>
                    <td className="px-3 py-2">
                      <Badge tone={row.problem === null ? 'success' : 'danger'}>
                        {row.problem === null ? 'Siap' : 'Dilewati'}
                      </Badge>{' '}
                      {row.problem ?? row.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button
            type="button"
            className="justify-self-start"
            disabled={pending || preview.valid === 0 || preview.errors.length > 0}
            onClick={() => {
              void apply();
            }}
          >
            Impor {preview.valid} redirect
          </Button>
        </>
      )}
    </Panel>
  );
}
