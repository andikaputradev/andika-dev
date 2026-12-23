'use client';

import { X } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { ActionError } from '@/lib/action-result';
import { cn } from '@/lib/utils';

interface Notice {
  id: number;
  tone: 'success' | 'error';
  message: string;
  signIn: boolean;
}

interface NoticeApi {
  notify: (message: string) => void;
  fail: (error: ActionError | string) => void;
}

const NoticeContext = createContext<NoticeApi | null>(null);
const VISIBLE_MS = 8000;

export function useNotices(): NoticeApi {
  const api = useContext(NoticeContext);
  if (api === null) throw new Error('useNotices memerlukan NoticeProvider');
  return api;
}

export function NoticeProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [notices, setNotices] = useState<Notice[]>([]);
  const counter = useRef(0);

  const dismiss = useCallback((id: number) => {
    setNotices((current) => current.filter((item) => item.id !== id));
  }, []);

  const push = useCallback(
    (notice: Omit<Notice, 'id'>) => {
      counter.current += 1;
      const id = counter.current;
      setNotices((current) => [...current.slice(-2), { ...notice, id }]);
      if (notice.tone === 'success') {
        setTimeout(() => {
          dismiss(id);
        }, VISIBLE_MS);
      }
    },
    [dismiss],
  );

  const api = useMemo<NoticeApi>(
    () => ({
      notify: (message) => {
        push({ tone: 'success', message, signIn: false });
      },
      fail: (error) => {
        push(
          typeof error === 'string'
            ? { tone: 'error', message: error, signIn: false }
            : { tone: 'error', message: error.message, signIn: error.code === 'UNAUTHORIZED' },
        );
      },
    }),
    [push],
  );

  return (
    <NoticeContext value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-(--z-toast) grid justify-items-end gap-3">
        {(['success', 'error'] as const).map((tone) => (
          <div
            key={tone}
            role={tone === 'error' ? 'alert' : 'status'}
            aria-label={tone === 'error' ? 'Galat' : 'Pemberitahuan'}
            className="grid w-full max-w-md gap-3"
          >
            {notices
              .filter((notice) => notice.tone === tone)
              .map((notice) => (
                <div
                  key={notice.id}
                  className={cn(
                    'pointer-events-auto flex items-start justify-between gap-3 rounded-lg border-2 bg-raised p-4 text-ink',
                    tone === 'error' ? 'border-danger' : 'border-success',
                  )}
                >
                  <p>
                    {tone === 'error' ? <strong>Gagal. </strong> : null}
                    {notice.message}
                    {notice.signIn ? (
                      <>
                        {' '}
                        <a href="/admin/masuk" target="_blank" rel="noopener" className="underline">
                          Masuk di tab baru
                        </a>
                      </>
                    ) : null}
                  </p>
                  <button
                    type="button"
                    aria-label="Tutup pemberitahuan"
                    className="inline-flex size-8 shrink-0 items-center justify-center"
                    onClick={() => {
                      dismiss(notice.id);
                    }}
                  >
                    <X aria-hidden="true" className="size-4" />
                  </button>
                </div>
              ))}
          </div>
        ))}
      </div>
    </NoticeContext>
  );
}
