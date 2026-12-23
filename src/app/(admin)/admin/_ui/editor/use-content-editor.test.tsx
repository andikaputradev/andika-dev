import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NoticeProvider } from '@/components/admin/notices';
import type { ContentRecord } from '@/features/content/record';
import { emptyFaq, type FaqInput } from '@/features/faq/schemas';
import type { ActionError, ActionResult } from '@/lib/action-result';
import { useContentEditor } from './use-content-editor';

const saveContent = vi.hoisted(() => vi.fn());

vi.mock('next/navigation', () => ({
  unstable_rethrow: () => undefined,
  useRouter: () => ({ replace: vi.fn() }),
}));
vi.mock('../../_actions/content', () => ({
  saveContent,
  checkContent: () => Promise.resolve({ ok: true, data: [] }),
  currentContent: vi.fn(),
  restoreRevision: vi.fn(),
  transitionContent: vi.fn(),
}));

const input: FaqInput = { ...emptyFaq, question: 'Pertanyaan awal?', slug: 'pertanyaan-awal' };
const record: ContentRecord<'faq'> = {
  id: '0b8f0f0e-9c3f-4a53-9a5e-0e7f7a1b2c3d',
  version: 1,
  status: 'draft',
  publishedAt: null,
  deletedAt: null,
  input,
} as ContentRecord<'faq'>;

function edited() {
  const view = renderHook(
    () =>
      useContentEditor({ entity: 'faq', initial: emptyFaq, record, issues: [], keepBackup: false }),
    { wrapper: NoticeProvider },
  );
  act(() => {
    view.result.current.form.set('question', 'Pertanyaan yang disunting?');
  });
  return view.result;
}

const seconds = (count: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(count * 1000);
  });

const refused = (error: ActionError): Promise<ActionResult<never>> =>
  Promise.resolve({ ok: false, error });

function accepted(request: { input: FaqInput }) {
  const saved = { ...record, version: 2, input: request.input, issues: [] };
  return Promise.resolve({ ok: true, data: { notices: [], record: saved } });
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  saveContent.mockReset();
});

describe('simpan otomatis', () => {
  it('mencoba lagi sendiri setelah jaringan gagal tanpa menunggu ketikan baru', async () => {
    saveContent
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockImplementation(accepted);
    const editor = edited();
    await seconds(20);
    expect(saveContent).toHaveBeenCalledTimes(1);
    expect(editor.current.saveStatus).toMatch(/^Belum tersimpan otomatis\. .*Dicoba lagi/);
    expect(editor.current.dirty).toBe(true);
    await seconds(20);
    expect(saveContent).toHaveBeenCalledTimes(2);
    expect(editor.current.saveStatus).toMatch(/^Tersimpan otomatis pukul/);
    expect(editor.current.dirty).toBe(false);
    await seconds(60);
    expect(saveContent).toHaveBeenCalledTimes(2);
  });

  it('langsung mencoba lagi begitu koneksi kembali', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    saveContent
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockImplementation(accepted);
    const editor = edited();
    await seconds(20);
    expect(editor.current.saveStatus).toContain('Koneksi internet terputus');
    await act(async () => {
      window.dispatchEvent(new Event('online'));
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(saveContent).toHaveBeenCalledTimes(2);
    expect(editor.current.dirty).toBe(false);
  });

  it.each<[string, ActionError, RegExp]>([
    ['isian tidak valid', { code: 'VALIDATION', message: 'x' }, /isian yang belum valid/],
    ['sesi berakhir', { code: 'UNAUTHORIZED', message: 'Sesi berakhir.' }, /Sesi berakhir\.$/],
  ])('tidak mengulang saat %s', async (_name, error, status) => {
    saveContent.mockImplementation(() => refused(error));
    const editor = edited();
    await seconds(90);
    expect(saveContent).toHaveBeenCalledTimes(1);
    expect(editor.current.saveStatus).toMatch(status);
  });
});

describe('aksi pemilik saat simpan otomatis berjalan', () => {
  function heldAutosave() {
    let release = () => {};
    saveContent
      .mockImplementationOnce(
        (request: { input: FaqInput }) =>
          new Promise((resolve) => {
            release = () => {
              void accepted(request).then(resolve);
            };
          }),
      )
      .mockImplementation(accepted);
    return () => {
      release();
    };
  }

  it('menerbitkan setelah simpan otomatis selesai, dengan versi terbaru', async () => {
    const release = heldAutosave();
    const editor = edited();
    await seconds(20);
    let published: Promise<boolean> | undefined;
    act(() => {
      published = editor.current.save({ kind: 'publish' });
    });
    expect(editor.current.pending).toBe('publish');
    await act(async () => {
      release();
      await published;
    });
    await expect(published).resolves.toBe(true);
    expect(saveContent).toHaveBeenCalledTimes(2);
    expect(saveContent).toHaveBeenLastCalledWith(
      expect.objectContaining({ version: 2, intent: { kind: 'publish' }, autosave: false }),
    );
  });
});
