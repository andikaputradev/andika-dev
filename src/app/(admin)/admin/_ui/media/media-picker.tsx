'use client';

import { useEffect, useState } from 'react';
import { Dialog } from '@/components/admin/dialog';
import { TextField } from '@/components/admin/fields';
import { Button } from '@/components/ui/button';
import type { MediaDto } from '@/features/media/model';
import type { ActionResult } from '@/lib/action-result';
import { callAction } from '@/lib/call-action';
import type { MediaEntity } from '@/lib/media/public-id';
import { browseMedia } from '../../_actions/media';
import { useMediaLibrary } from './media-context';
import { MediaThumb } from './media-thumb';
import { Uploader } from './uploader';

interface Listing {
  items: MediaDto[];
  page: number;
  pageCount: number;
  total: number;
}

export function MediaPicker({
  title,
  entity,
  onPick,
  onClose,
}: Readonly<{
  title: string;
  entity: MediaEntity;
  onPick: (media: MediaDto) => void;
  onClose: () => void;
}>) {
  const { remember, videoEnabled } = useMediaLibrary();
  const [term, setTerm] = useState('');
  const [query, setQuery] = useState({ q: '', page: 1 });
  const [result, setResult] = useState<ActionResult<Listing> | null>(null);

  useEffect(() => {
    let active = true;
    void callAction(() => browseMedia({ ...query, kind: 'image', sort: 'newest' })).then((next) => {
      if (active) setResult(next);
    });
    return () => {
      active = false;
    };
  }, [query]);

  const pick = (media: MediaDto) => {
    remember(media);
    onPick(media);
  };

  return (
    <Dialog open size="wide" title={title} onClose={onClose}>
      <div className="grid gap-6">
        <details className="rounded-lg border-2 border-line-soft p-3">
          <summary className="min-h-9 cursor-pointer content-center font-semibold">
            Unggah gambar baru
          </summary>
          <div className="pt-3">
            <Uploader
              entity={entity}
              videoEnabled={videoEnabled}
              onUploaded={(media) => {
                remember(media);
                setQuery({ q: '', page: 1 });
                setTerm('');
              }}
            />
          </div>
        </details>
        <form
          role="search"
          className="flex items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setQuery({ q: term.trim(), page: 1 });
          }}
        >
          <TextField
            name="cari-media"
            label="Cari nama atau teks alternatif"
            type="search"
            value={term}
            errors={undefined}
            onChange={setTerm}
            className="flex-1"
          />
          <Button type="submit" variant="outline">
            Cari
          </Button>
        </form>
        {result === null ? (
          <p role="status">Memuat media</p>
        ) : !result.ok ? (
          <p role="alert" className="text-danger">
            {result.error.message}
          </p>
        ) : result.data.items.length === 0 ? (
          <p role="status">Tidak ada gambar yang cocok.</p>
        ) : (
          <>
            <ul
              aria-label="Gambar"
              className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5"
            >
              {result.data.items.map((media) => (
                <li key={media.id}>
                  <button
                    type="button"
                    onClick={() => {
                      pick(media);
                    }}
                    className="grid w-full gap-2 rounded-lg border-2 border-line-soft p-2 text-start hover:border-action"
                  >
                    <MediaThumb media={media} />
                    <span className="text-sm font-semibold break-words">{media.displayName}</span>
                    <span className="text-xs text-ink-muted">
                      {media.isDecorative ? 'Hiasan' : (media.altText ?? 'Tanpa teks alternatif')}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p role="status" className="text-sm text-ink-muted">
                {result.data.total} gambar, halaman {result.data.page} dari {result.data.pageCount}
              </p>
              <div className="flex gap-2">
                {[-1, 1].map((step) => {
                  const target = result.data.page + step;
                  return (
                    <Button
                      key={step}
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={target < 1 || target > result.data.pageCount}
                      onClick={() => {
                        setQuery((current) => ({ ...current, page: target }));
                      }}
                    >
                      {step < 0 ? 'Sebelumnya' : 'Berikutnya'}
                    </Button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </Dialog>
  );
}
