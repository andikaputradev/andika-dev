import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ActionResult } from '@/lib/action-result';
import { createFormApi } from '@/lib/form';
import { ConfirmDialog } from './confirm';
import { ErrorSummary } from './error-summary';
import { CheckboxField, NumberField, SelectField, TextAreaField, TextField } from './fields';
import { NoticeProvider, useNotices } from './notices';
import { Pagination, SortHeader } from './pagination';
import { BackupCodes } from './secret-codes';
import { moveItem, SortableList } from './sortable-list';
import { SubmitButton } from './submit-button';
import { useSubmit } from './use-submit';

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
  Element.prototype.scrollIntoView = vi.fn();
});

interface Values {
  title: string;
  body: string;
  price: number | null;
  kind: 'a' | 'b';
  active: boolean;
}

const labels: Record<string, string> = { title: 'Judul', price: 'Harga' };

function SampleForm({ save }: Readonly<{ save: () => Promise<ActionResult<null>> }>) {
  const { errors, attempt, pending, submit } = useSubmit();
  const [value, setValue] = useState<Values>({
    title: '',
    body: '',
    price: null,
    kind: 'a',
    active: false,
  });
  const form = createFormApi(value, errors, setValue);
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit(save);
      }}
    >
      <ErrorSummary errors={errors} focusKey={attempt} labels={(field) => labels[field] ?? field} />
      <TextField {...form.text('title')} label="Judul" hint="Paling banyak 5" max={5} required />
      <TextAreaField {...form.text('body')} label="Isi" max={10} />
      <NumberField {...form.amount('price')} label="Harga" grouped />
      <SelectField
        name="kind"
        label="Jenis"
        errors={undefined}
        value={value.kind}
        options={[
          { value: 'a', label: 'Pertama' },
          { value: 'b', label: 'Kedua' },
        ]}
        onChange={(kind) => {
          form.set('kind', kind);
        }}
      />
      <CheckboxField {...form.toggle('active')} label="Aktif" />
      <SubmitButton pending={pending}>Simpan</SubmitButton>
      <output>{JSON.stringify(value)}</output>
    </form>
  );
}

describe('formulir', () => {
  it('menautkan ringkasan galat ke isian dan memfokuskan isian salah pertama', async () => {
    const user = userEvent.setup();
    render(
      <SampleForm
        save={() =>
          Promise.resolve({
            ok: false,
            error: {
              code: 'VALIDATION',
              message: 'Periksa isian.',
              fieldErrors: { title: ['wajib diisi'], price: ['harus lebih dari 0'] },
            },
          })
        }
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    const summary = await screen.findByRole('alert');
    expect(summary).toHaveTextContent('2 isian perlu diperbaiki');
    const title = screen.getByLabelText(/^Judul/);
    await waitFor(() => {
      expect(title).toHaveFocus();
    });
    expect(title).toHaveAccessibleDescription('Paling banyak 5 Judul: wajib diisi');
    expect(title).toBeInvalid();
    await user.click(within(summary).getByRole('link', { name: 'Harga: harus lebih dari 0' }));
    expect(screen.getByLabelText('Harga')).toHaveFocus();
  });

  it('memfokuskan ringkasan bila galat tidak terkait isian', async () => {
    const user = userEvent.setup();
    render(<SampleForm save={() => Promise.reject(new TypeError('jaringan'))} />);
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    const summary = await screen.findByRole('alert');
    expect(summary).toHaveTextContent('Isian Anda tetap ada');
    await waitFor(() => {
      expect(summary).toHaveFocus();
    });
  });

  it('mengubah setiap jenis isian dan mengabaikan huruf pada angka', async () => {
    const user = userEvent.setup();
    render(<SampleForm save={() => Promise.resolve({ ok: true, data: null })} />);
    await user.type(screen.getByLabelText(/^Judul/), 'Abcdef');
    await user.type(screen.getByLabelText('Isi'), 'teks');
    await user.type(screen.getByLabelText('Harga'), 'Rp1500000');
    await user.selectOptions(screen.getByLabelText('Jenis'), 'Kedua');
    await user.click(screen.getByLabelText('Aktif'));
    expect(screen.getByText('6/5')).toBeInTheDocument();
    expect(screen.getByLabelText('Harga')).toHaveValue('1.500.000');
    expect(JSON.parse(screen.getByRole('status').textContent)).toEqual({
      title: 'Abcdef',
      body: 'teks',
      price: 1_500_000,
      kind: 'b',
      active: true,
    });
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('ConfirmDialog', () => {
  it('mengunci tindakan sampai kata konfirmasi diketik persis', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    render(
      <ConfirmDialog
        open
        title="Hapus permanen?"
        description="Tidak dapat dibatalkan."
        confirmLabel="Hapus permanen"
        word="HAPUS"
        destructive
        onConfirm={onConfirm}
        onClose={onClose}
      />,
    );
    const button = screen.getByRole('button', { name: 'Hapus permanen' });
    await user.type(screen.getByLabelText('Ketik HAPUS untuk melanjutkan'), 'hapus');
    expect(button).toBeDisabled();
    await user.clear(screen.getByLabelText('Ketik HAPUS untuk melanjutkan'));
    await user.type(screen.getByLabelText('Ketik HAPUS untuk melanjutkan'), 'HAPUS');
    await user.click(button);
    expect(onConfirm).toHaveBeenCalledOnce();
    await user.click(screen.getByRole('button', { name: 'Batal' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});

function NoticeButtons() {
  const { notify, fail } = useNotices();
  return (
    <>
      <button
        onClick={() => {
          notify('Tersimpan.');
        }}
      >
        berhasil
      </button>
      <button
        onClick={() => {
          fail({ code: 'UNAUTHORIZED', message: 'Sesi tidak valid.' });
        }}
      >
        sesi habis
      </button>
    </>
  );
}

describe('pemberitahuan', () => {
  it('memisahkan pesan berhasil dan galat, dan menawarkan masuk di tab baru', async () => {
    const user = userEvent.setup();
    render(
      <NoticeProvider>
        <NoticeButtons />
      </NoticeProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'berhasil' }));
    await user.click(screen.getByRole('button', { name: 'sesi habis' }));
    expect(screen.getByRole('status', { name: 'Pemberitahuan' })).toHaveTextContent('Tersimpan.');
    const alert = screen.getByRole('alert', { name: 'Galat' });
    expect(alert).toHaveTextContent('Gagal. Sesi tidak valid.');
    expect(within(alert).getByRole('link')).toHaveAttribute('target', '_blank');
    await user.click(within(alert).getByRole('button', { name: 'Tutup pemberitahuan' }));
    expect(alert).toBeEmptyDOMElement();
  });
});

describe('SortableList', () => {
  function Sample({ onOrder }: Readonly<{ onOrder: (order: string[]) => void }>) {
    const [items, setItems] = useState(['Satu', 'Dua', 'Tiga']);
    return (
      <SortableList
        items={items}
        label="Urutan"
        idOf={(item) => item}
        nameOf={(item) => item}
        onMove={(from, to) => {
          const next = moveItem(items, from, to);
          setItems(next);
          onOrder(next);
        }}
      >
        {(item) => <span>{item}</span>}
      </SortableList>
    );
  }

  it('memindah dengan tombol dan mengumumkan posisi baru', async () => {
    const user = userEvent.setup();
    const onOrder = vi.fn();
    render(<Sample onOrder={onOrder} />);
    expect(screen.getByRole('button', { name: 'Naikkan Satu' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Turunkan Tiga' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Turunkan Satu' }));
    expect(onOrder).toHaveBeenLastCalledWith(['Dua', 'Satu', 'Tiga']);
    expect(screen.getByText('Satu dipindah ke posisi 2 dari 3.')).toHaveAttribute('role', 'status');
    await user.click(screen.getByRole('button', { name: 'Naikkan Tiga' }));
    expect(onOrder).toHaveBeenLastCalledWith(['Dua', 'Tiga', 'Satu']);
  });

  it('tidak mengubah daftar asal dan mengabaikan indeks di luar batas', () => {
    const items = ['a', 'b'];
    expect(moveItem(items, 0, 1)).toEqual(['b', 'a']);
    expect(moveItem(items, 5, 0)).toEqual(['a', 'b']);
    expect(items).toEqual(['a', 'b']);
  });
});

describe('navigasi daftar', () => {
  it('menyembunyikan tautan di luar batas halaman', () => {
    render(
      <Pagination page={1} pageCount={2} total={21} noun="artikel" hrefFor={(n) => `/a?p=${n}`} />,
    );
    expect(screen.queryByRole('link', { name: 'Sebelumnya' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Berikutnya' })).toHaveAttribute('href', '/a?p=2');
    expect(screen.getByText('21 artikel, halaman 1 dari 2')).toBeInTheDocument();
  });

  it('menyatakan arah urutan lewat aria-sort', () => {
    render(
      <table>
        <thead>
          <tr>
            <SortHeader label="Judul" active direction="asc" href="/a" />
            <SortHeader label="Tanggal" active={false} direction="desc" href="/b" />
          </tr>
        </thead>
      </table>,
    );
    expect(screen.getByRole('columnheader', { name: /Judul/ })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    expect(screen.getByRole('columnheader', { name: /Tanggal/ })).toHaveAttribute(
      'aria-sort',
      'none',
    );
  });
});

describe('BackupCodes', () => {
  const createObjectURL = vi.fn(() => 'blob:uji');
  const revokeObjectURL = vi.fn();
  beforeEach(() => {
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL }));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('menyalin seluruh kode dan melaporkan penolakan peramban', async () => {
    const user = userEvent.setup();
    render(<BackupCodes codes={['aaaaa-11111', 'bbbbb-22222']} />);
    await user.click(screen.getByRole('button', { name: 'Salin kode' }));
    expect(await screen.findByText('Kode pemulihan disalin.')).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe('aaaaa-11111\nbbbbb-22222');
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('ditolak'));
    await user.click(screen.getByRole('button', { name: 'Salin kode' }));
    expect(await screen.findByText(/menolak menyalin/)).toBeInTheDocument();
  });

  it('membebaskan alamat berkas sementara setelah mengunduh', async () => {
    const user = userEvent.setup();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    render(<BackupCodes codes={['aaaaa-11111']} />);
    await user.click(screen.getByRole('button', { name: 'Unduh sebagai berkas' }));
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:uji');
  });
});
