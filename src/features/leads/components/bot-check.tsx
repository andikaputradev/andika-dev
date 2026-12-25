'use client';

import { useEffect, useRef, useState } from 'react';
import { loadTurnstile, type TurnstileApi } from './turnstile-loader';

type Phase = 'menunggu' | 'tampil' | 'gagal';

const notes = {
  menunggu: 'Pemeriksaan bot dimuat saat Anda mulai mengisi.',
  memuat: 'Memuat pemeriksaan bot dari Cloudflare.',
  gagal: 'Pemeriksaan bot tidak dapat dimuat. Periksa koneksi atau pemblokir skrip Anda.',
};

export function BotCheck({
  siteKey,
  active,
  round,
  onToken,
}: Readonly<{
  siteKey: string;
  active: boolean;
  round: string;
  onToken: (token: string) => void;
}>) {
  const holder = useRef<HTMLDivElement>(null);
  const widget = useRef<{ api: TurnstileApi; id: string }>(undefined);
  const [phase, setPhase] = useState<Phase>('menunggu');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!active) return;
    let live = true;
    loadTurnstile()
      .then((api) => {
        if (!live || holder.current === null) return;
        const id = api.render(holder.current, {
          sitekey: siteKey,
          action: 'kontak',
          language: 'id',
          theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
          size: 'flexible',
          'response-field': false,
          callback: (token) => {
            setPhase('tampil');
            onToken(token);
          },
          'expired-callback': () => {
            onToken('');
          },
          'timeout-callback': () => {
            onToken('');
          },
          'error-callback': () => {
            onToken('');
            setPhase('gagal');
            return true;
          },
        });
        if (id == null) {
          setPhase('gagal');
          return;
        }
        widget.current = { api, id };
        setPhase('tampil');
      })
      .catch(() => {
        if (live) setPhase('gagal');
      });
    return () => {
      live = false;
      widget.current?.api.remove(widget.current.id);
      widget.current = undefined;
    };
  }, [active, attempt, siteKey, onToken]);

  useEffect(() => {
    if (round === '' || widget.current === undefined) return;
    onToken('');
    widget.current.api.reset(widget.current.id);
  }, [round, onToken]);

  return (
    <div className="grid gap-2">
      <div className="grid bot-check items-center">
        <div ref={holder} hidden={phase !== 'tampil'} />
        {phase === 'tampil' ? null : (
          <p role={phase === 'gagal' ? 'alert' : undefined} className="text-sm text-ink-muted">
            {notes[phase === 'menunggu' && active ? 'memuat' : phase]}
          </p>
        )}
      </div>
      {phase === 'gagal' ? (
        <button
          type="button"
          className="cta cta-quiet cut-plate outlined cut-sm justify-self-start"
          onClick={() => {
            setPhase('menunggu');
            setAttempt((current) => current + 1);
          }}
        >
          Muat ulang pemeriksaan
        </button>
      ) : null}
    </div>
  );
}
