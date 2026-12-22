import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ActionResult } from '@/lib/action-result';
import { Uploader } from './uploader';

const uploadUrl = `${window.location.origin}/unggah`;
const createUploadIntent = vi.hoisted(() => vi.fn());
const registerMedia = vi.hoisted(() => vi.fn());

vi.mock('../../_actions/media', () => ({ createUploadIntent, registerMedia }));

const server = setupServer();

function granted(name: string): ActionResult<unknown> {
  return {
    ok: true,
    data: {
      intentId: `niat-${name}`,
      publicId: `andikadev/local/umum/${name}`,
      uploadUrl,
      apiKey: '000000000000',
      signature: 'tanda-tangan',
      params: { public_id: `andikadev/local/umum/${name}`, timestamp: '1' },
    },
  };
}

const file = (name: string, type = 'image/png', size = 2048) =>
  new File([new Uint8Array(size)], name, { type });

let dimensions = { width: 800, height: 600 };

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
  URL.createObjectURL = vi.fn(() => 'blob:uji');
  URL.revokeObjectURL = vi.fn();
  HTMLImageElement.prototype.decode = () => Promise.resolve();
  Object.defineProperty(HTMLImageElement.prototype, 'naturalWidth', {
    configurable: true,
    get: () => dimensions.width,
  });
  Object.defineProperty(HTMLImageElement.prototype, 'naturalHeight', {
    configurable: true,
    get: () => dimensions.height,
  });
});

beforeEach(() => {
  dimensions = { width: 800, height: 600 };
  createUploadIntent.mockImplementation(({ fileName }: { fileName: string }) =>
    Promise.resolve(granted(fileName)),
  );
  registerMedia.mockImplementation((input: object) => Promise.resolve({ ok: true, data: input }));
});

afterEach(() => {
  vi.clearAllMocks();
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});

async function choose(files: File[], entity: 'umum' | 'testimoni' = 'umum') {
  const user = userEvent.setup({ applyAccept: false });
  const onUploaded = vi.fn();
  render(<Uploader entity={entity} videoEnabled={false} onUploaded={onUploaded} />);
  await user.upload(screen.getByLabelText('Pilih berkas untuk diunggah'), files);
  return { user, onUploaded };
}

describe('Uploader', () => {
  it('meminta teks alternatif sebelum mengunggah lalu mendaftarkan berkas', async () => {
    const received: string[] = [];
    server.use(
      http.post(uploadUrl, async ({ request }) => {
        received.push(await request.text());
        return HttpResponse.json({});
      }),
    );
    const { user, onUploaded } = await choose([file('sampul.png')]);
    const button = await screen.findByRole('button', { name: 'Unggah 1 berkas' });
    expect(button).toBeDisabled();
    await user.type(screen.getByLabelText(/Teks alternatif sampul\.png/), 'Layar beranda');
    await user.click(button);
    await waitFor(() => {
      expect(onUploaded).toHaveBeenCalledOnce();
    });
    expect(registerMedia).toHaveBeenCalledWith(
      expect.objectContaining({
        intentId: 'niat-sampul.png',
        altText: 'Layar beranda',
        isDecorative: false,
      }),
    );
    expect(received).toHaveLength(1);
    expect(received[0]).toContain('name="signature"');
  });

  it('menolak jenis, ukuran, dan dimensi yang tidak diizinkan tanpa meminta tanda tangan', async () => {
    dimensions = { width: 6001, height: 10 };
    await choose([
      file('gambar.svg', 'image/svg+xml'),
      file('animasi.gif', 'image/gif'),
      file('besar.png', 'image/png', 10 * 1024 * 1024 + 1),
    ]);
    await waitFor(() => {
      expect(screen.getAllByText(/^Ditolak/)).toHaveLength(3);
    });
    expect(screen.getByText(/6000/, { selector: 'p.text-danger' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Unggah/ })).toBeDisabled();
    expect(createUploadIntent).not.toHaveBeenCalled();
  });

  it('mengunggah paling banyak tiga berkas bersamaan', async () => {
    let running = 0;
    let peak = 0;
    server.use(
      http.post(uploadUrl, async () => {
        running += 1;
        peak = Math.max(peak, running);
        await new Promise((resolve) => setTimeout(resolve, 30));
        running -= 1;
        return HttpResponse.json({});
      }),
    );
    const { user, onUploaded } = await choose(
      Array.from({ length: 5 }, (_, index) => file(`g${index}.png`)),
    );
    for (const box of await screen.findAllByLabelText(/Hanya hiasan/)) await user.click(box);
    await user.click(screen.getByRole('button', { name: 'Unggah 5 berkas' }));
    await waitFor(() => {
      expect(onUploaded).toHaveBeenCalledTimes(5);
    });
    expect(peak).toBe(3);
  });

  it('meminta niat baru saat mencoba lagi setelah penyimpanan menolak', async () => {
    server.use(http.post(uploadUrl, () => HttpResponse.json({}, { status: 401 }), { once: true }));
    const { user, onUploaded } = await choose([file('a.png')]);
    await user.click(await screen.findByLabelText(/Hanya hiasan/));
    await user.click(screen.getByRole('button', { name: 'Unggah 1 berkas' }));
    expect(await screen.findByText(/menolak berkas \(kode 401\)/)).toBeInTheDocument();
    expect(registerMedia).not.toHaveBeenCalled();
    server.use(http.post(uploadUrl, () => HttpResponse.json({})));
    await user.click(screen.getByRole('button', { name: 'Coba lagi 1 berkas' }));
    await waitFor(() => {
      expect(onUploaded).toHaveBeenCalledOnce();
    });
    expect(createUploadIntent).toHaveBeenCalledTimes(2);
  });

  it('menampilkan alasan penolakan verifikasi server', async () => {
    server.use(http.post(uploadUrl, () => HttpResponse.json({})));
    registerMedia.mockResolvedValue({
      ok: false,
      error: { code: 'VALIDATION', message: 'Ditolak.', fieldErrors: { file: ['Format salah.'] } },
    });
    const { user, onUploaded } = await choose([file('a.png')]);
    await user.click(await screen.findByLabelText(/Hanya hiasan/));
    await user.click(screen.getByRole('button', { name: 'Unggah 1 berkas' }));
    expect(await screen.findByText(/Ditolak\. Format salah\./)).toBeInTheDocument();
    expect(onUploaded).not.toHaveBeenCalled();
  });

  it('membatalkan unggahan yang sedang berjalan', async () => {
    let release: () => void = () => undefined;
    server.use(
      http.post(uploadUrl, async () => {
        await new Promise<void>((resolve) => {
          release = resolve;
        });
        return HttpResponse.json({});
      }),
    );
    const { user } = await choose([file('a.png')]);
    await user.click(await screen.findByLabelText(/Hanya hiasan/));
    await user.click(screen.getByRole('button', { name: 'Unggah 1 berkas' }));
    await user.click(await screen.findByRole('button', { name: 'Batalkan unggahan a.png' }));
    expect(await screen.findByText(/Unggahan dibatalkan/)).toBeInTheDocument();
    expect(registerMedia).not.toHaveBeenCalled();
    release();
  });

  it('mengunci unggahan testimoni sampai seluruh daftar redaksi dicentang', async () => {
    const { user } = await choose([file('chat.png')], 'testimoni');
    await user.click(await screen.findByLabelText(/Hanya hiasan/));
    const button = screen.getByRole('button', { name: 'Unggah 1 berkas' });
    expect(button).toBeDisabled();
    const checks = screen.getAllByRole('checkbox', { name: /tertutup/ });
    for (const check of checks) await user.click(check);
    expect(button).toBeEnabled();
    const [first] = checks;
    if (first !== undefined) await user.click(first);
    expect(button).toBeDisabled();
  });

  it('menerima berkas yang diseret ke zona unggah', async () => {
    render(<Uploader entity="umum" videoEnabled={false} onUploaded={vi.fn()} />);
    const zone = screen.getByText(/Atau seret berkas/).parentElement;
    if (zone === null) throw new Error('zona unggah tidak ditemukan');
    await act(async () => {
      fireEvent.drop(zone, { dataTransfer: { files: [file('seret.png')] } });
      await Promise.resolve();
    });
    expect(await screen.findByText('seret.png')).toBeInTheDocument();
  });
});
