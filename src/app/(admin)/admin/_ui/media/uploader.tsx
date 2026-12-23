'use client';

import { Upload, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { CheckboxField, TextField } from '@/components/admin/fields';
import { Button } from '@/components/ui/button';
import type { MediaDto } from '@/features/media/model';
import { redactionChecklist } from '@/features/testimonials/model';
import { formatBytes } from '@/lib/format';
import { acceptAttribute, ALT_MAX, ALT_RECOMMENDED, PARALLEL_UPLOADS } from '@/lib/media/limits';
import type { MediaEntity } from '@/lib/media/public-id';
import { cn } from '@/lib/utils';
import { inspectFile, uploadFile, UploadError } from './upload';

type Status = 'checking' | 'rejected' | 'ready' | 'uploading' | 'registering' | 'done' | 'failed';

interface Item {
  key: string;
  file: File;
  preview: string | null;
  status: Status;
  progress: number;
  message: string;
  altText: string;
  isDecorative: boolean;
}

const statusLabels: Record<Status, string> = {
  checking: 'Memeriksa berkas',
  rejected: 'Ditolak',
  ready: 'Siap diunggah',
  uploading: 'Mengunggah',
  registering: 'Memverifikasi di server',
  done: 'Selesai',
  failed: 'Gagal',
};

function describedWell(item: Item): boolean {
  return (
    item.isDecorative || (item.altText.trim() !== '' && Array.from(item.altText).length <= ALT_MAX)
  );
}

export function Uploader({
  entity,
  videoEnabled,
  onUploaded,
}: Readonly<{
  entity: MediaEntity;
  videoEnabled: boolean;
  onUploaded: (media: MediaDto) => void;
}>) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const controllers = useRef(new Map<string, AbortController>());
  const previews = useRef(new Set<string>());
  const counter = useRef(0);
  const [items, setItems] = useState<readonly Item[]>([]);
  const [over, setOver] = useState(false);
  const [checked, setChecked] = useState<ReadonlySet<number>>(new Set());
  const needsRedaction = entity === 'testimoni';
  const redacted = !needsRedaction || checked.size === redactionChecklist.length;

  useEffect(() => {
    const running = controllers.current;
    const urls = previews.current;
    return () => {
      for (const controller of running.values()) controller.abort();
      for (const url of urls) URL.revokeObjectURL(url);
    };
  }, []);

  const patch = (key: string, change: Partial<Item>) => {
    setItems((current) =>
      current.map((item) => (item.key === key ? { ...item, ...change } : item)),
    );
  };

  function add(files: FileList | null) {
    if (files === null) return;
    const added = Array.from(files).map((file): Item => {
      counter.current += 1;
      const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : null;
      if (preview !== null) previews.current.add(preview);
      return {
        key: `berkas-${counter.current}`,
        file,
        preview,
        status: 'checking',
        progress: 0,
        message: '',
        altText: '',
        isDecorative: false,
      };
    });
    setItems((current) => [...current, ...added]);
    for (const item of added) {
      void inspectFile(item.file, videoEnabled).then((problem) => {
        patch(
          item.key,
          problem === null ? { status: 'ready' } : { status: 'rejected', message: problem },
        );
      });
    }
  }

  async function upload(item: Item) {
    const controller = new AbortController();
    controllers.current.set(item.key, controller);
    patch(item.key, { status: 'uploading', progress: 0, message: '' });
    try {
      const media = await uploadFile(item.file, item, {
        entity,
        signal: controller.signal,
        onProgress: (progress) => {
          patch(item.key, { progress });
        },
        onPhase: (status) => {
          patch(item.key, { status });
        },
      });
      patch(item.key, { status: 'done', progress: 100 });
      onUploaded(media);
    } catch (error) {
      patch(item.key, {
        status: 'failed',
        message: error instanceof UploadError ? error.message : 'Unggahan gagal. Coba lagi.',
      });
    } finally {
      controllers.current.delete(item.key);
    }
  }

  const waiting = items.filter((item) => item.status === 'ready' || item.status === 'failed');
  const incomplete = waiting.filter((item) => !describedWell(item));
  const busy = items.some((item) => item.status === 'uploading' || item.status === 'registering');
  const finished = items.filter((item) => item.status === 'done').length;

  async function uploadAll() {
    const queue = [...waiting];
    await Promise.all(
      Array.from({ length: Math.min(PARALLEL_UPLOADS, queue.length) }, async () => {
        for (let next = queue.shift(); next !== undefined; next = queue.shift()) {
          await upload(next);
        }
      }),
    );
  }

  return (
    <div className="grid gap-4">
      {needsRedaction ? (
        <fieldset className="rounded-lg border-2 border-signal p-4">
          <legend className="px-2 font-bold">Periksa redaksi sebelum mengunggah</legend>
          {redactionChecklist.map((label, index) => (
            <CheckboxField
              key={label}
              name={`redaksi-${index}`}
              label={label}
              errors={undefined}
              value={checked.has(index)}
              onChange={(on) => {
                setChecked((current) => {
                  const next = new Set(current);
                  if (on) next.add(index);
                  else next.delete(index);
                  return next;
                });
              }}
            />
          ))}
        </fieldset>
      ) : null}
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => {
          setOver(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          add(event.dataTransfer.files);
        }}
        className={cn(
          'grid justify-items-start gap-2 rounded-lg border-2 border-dashed p-4',
          over ? 'border-action bg-slot' : 'border-line',
        )}
      >
        <input
          ref={input}
          id={`${id}-berkas`}
          type="file"
          multiple
          accept={acceptAttribute(videoEnabled)}
          aria-label="Pilih berkas untuk diunggah"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            add(event.target.files);
            event.target.value = '';
          }}
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            input.current?.click();
          }}
        >
          <Upload aria-hidden="true" />
          Pilih gambar
        </Button>
        <p className="text-sm text-ink-muted">
          Atau seret berkas ke sini. JPG, PNG, WebP, AVIF; maksimal 10 MB dan 6000 piksel per sisi.
          {videoEnabled ? ' Video MP4 atau WebM maksimal 50 MB.' : ''}
        </p>
      </div>
      {items.length === 0 ? null : (
        <>
          <ul className="grid gap-3" aria-label="Antrean unggahan">
            {items.map((item) => (
              <li
                key={item.key}
                className="grid gap-3 rounded-lg border-2 border-line-soft p-3 md:grid-cols-[auto_minmax(0,1fr)]"
              >
                {item.preview === null ? (
                  <span className="grid h-24 w-24 place-items-center bg-slot text-sm">Video</span>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element -- pratinjau berkas lokal
                  <img src={item.preview} alt="" className="h-24 w-24 bg-slot object-contain" />
                )}
                <div className="grid min-w-0 gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 break-words">
                      <span className="font-semibold">{item.file.name}</span>{' '}
                      <span className="text-sm text-ink-muted">{formatBytes(item.file.size)}</span>
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-9"
                      aria-label={
                        item.status === 'uploading'
                          ? `Batalkan unggahan ${item.file.name}`
                          : `Singkirkan ${item.file.name}`
                      }
                      onClick={() => {
                        const controller = controllers.current.get(item.key);
                        if (controller !== undefined) controller.abort();
                        else setItems((current) => current.filter(({ key }) => key !== item.key));
                      }}
                    >
                      <X aria-hidden="true" />
                    </Button>
                  </div>
                  {item.status === 'ready' || item.status === 'failed' ? (
                    <>
                      <TextField
                        name={`${id}-${item.key}-alt`}
                        label={`Teks alternatif ${item.file.name}`}
                        hint={`Jelaskan isi gambar, sebaiknya tidak lebih dari ${ALT_RECOMMENDED} karakter.`}
                        max={ALT_MAX}
                        required={!item.isDecorative}
                        disabled={item.isDecorative}
                        value={item.altText}
                        errors={undefined}
                        onChange={(altText) => {
                          patch(item.key, { altText });
                        }}
                      />
                      <CheckboxField
                        name={`${id}-${item.key}-dekoratif`}
                        label="Hanya hiasan, tanpa teks alternatif"
                        value={item.isDecorative}
                        errors={undefined}
                        onChange={(isDecorative) => {
                          patch(item.key, { isDecorative });
                        }}
                      />
                    </>
                  ) : null}
                  {item.status === 'uploading' ? (
                    <progress
                      max={100}
                      value={item.progress}
                      aria-label={`Kemajuan ${item.file.name}`}
                      className="h-3 w-full"
                    />
                  ) : null}
                  <p
                    className={cn(
                      'text-sm',
                      item.status === 'failed' || item.status === 'rejected'
                        ? 'font-semibold text-danger'
                        : 'text-ink-muted',
                    )}
                  >
                    {statusLabels[item.status]}
                    {item.message === '' ? '' : `: ${item.message}`}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              disabled={waiting.length === 0 || incomplete.length > 0 || busy || !redacted}
              onClick={() => {
                void uploadAll();
              }}
            >
              {waiting.some((item) => item.status === 'failed') ? 'Coba lagi' : 'Unggah'}
              {waiting.length > 0 ? ` ${waiting.length} berkas` : ''}
            </Button>
            {incomplete.length > 0 ? (
              <p className="text-sm text-ink-muted">
                Lengkapi teks alternatif {incomplete.length} berkas, atau tandai hiasan.
              </p>
            ) : null}
          </div>
        </>
      )}
      <p role="status" className="sr-only">
        {items.length === 0 ? '' : `${finished} dari ${items.length} berkas selesai diunggah.`}
      </p>
    </div>
  );
}
