import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LeadFormState } from '../form-model';
import { submitLead } from '../public/submit-lead';
import { ContactForm } from './contact-form';
import { loadTurnstile, type TurnstileApi } from './turnstile-loader';

vi.mock('../public/submit-lead', () => ({ submitLead: vi.fn() }));
vi.mock('./turnstile-loader', () => ({ loadTurnstile: vi.fn() }));

const submit = vi.mocked(submitLead);
const load = vi.mocked(loadTurnstile);
const widget = {
  render: vi.fn<TurnstileApi['render']>(() => 'widget-1'),
  reset: vi.fn<TurnstileApi['reset']>(),
  remove: vi.fn<TurnstileApi['remove']>(),
};

const needs = [
  {
    slug: 'pembuatan-website',
    label: 'Pembuatan Website',
    category: 'website' as const,
    packages: [
      { slug: 'landing', name: 'Landing Page' },
      { slug: 'company-profile', name: 'Company Profile' },
    ],
  },
  { slug: 'joki-koding', label: 'Bantuan Koding', category: 'joki_koding' as const, packages: [] },
];

function renderForm(initial = { need: '', pack: '' }) {
  return render(
    <ContactForm
      siteKey="kunci-situs-uji"
      policyPath="/kebijakan-privasi"
      openedForm="formulir-bertanda-tangan"
      needs={needs}
      initial={initial}
      whatsapp="https://wa.me/628000"
    />,
  );
}

const rejected = (
  reason: Extract<LeadFormState, { status: 'rejected' }>['reason'],
  fieldErrors = {},
): LeadFormState => ({ status: 'rejected', reference: `ref-${reason}`, reason, fieldErrors });

function solveCheck(token: string) {
  const options = widget.render.mock.calls.at(-1)?.[1];
  act(() => {
    options?.callback(token);
  });
  return options;
}

const hiddenToken = () => document.querySelector<HTMLInputElement>('input[name="turnstile"]');
const send = () => screen.getByRole('button', { name: 'Kirim pesan' });

beforeEach(() => {
  load.mockResolvedValue(widget);
});

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

describe('ContactForm', () => {
  it('memuat pemeriksaan bot baru setelah formulir disentuh, lalu menyimpan tokennya', async () => {
    const user = userEvent.setup();
    const { unmount } = renderForm();
    expect(load).not.toHaveBeenCalled();
    await user.click(screen.getByLabelText('Nama'));
    await waitFor(() => {
      expect(widget.render).toHaveBeenCalledTimes(1);
    });
    const options = solveCheck('token-uji');
    expect(options).toMatchObject({ sitekey: 'kunci-situs-uji', language: 'id', theme: 'light' });
    expect(hiddenToken()).toHaveValue('token-uji');
    act(() => {
      options?.['expired-callback']();
    });
    expect(hiddenToken()).toHaveValue('');
    unmount();
    expect(widget.remove).toHaveBeenCalledWith('widget-1');
  });

  it('hanya menampilkan isian yang sesuai dengan saluran dan kebutuhan', async () => {
    const user = userEvent.setup();
    renderForm({ need: 'pembuatan-website', pack: 'company-profile' });
    expect(screen.getByLabelText(/^Paket/)).toHaveValue('company-profile');
    expect(screen.queryByLabelText('Untuk apa kode ini dipakai?')).toBeNull();
    await user.selectOptions(screen.getByLabelText('Kebutuhan'), 'joki-koding');
    expect(screen.queryByLabelText(/^Paket/)).toBeNull();
    expect(screen.getByLabelText('Untuk apa kode ini dipakai?')).toBeRequired();
    await user.click(screen.getByRole('radio', { name: 'Email' }));
    expect(screen.getByLabelText('Alamat email')).toHaveAttribute('type', 'email');
    expect(screen.queryByLabelText('Nomor WhatsApp')).toBeNull();
  });

  it('memindahkan fokus ke ringkasan galat dan mempertahankan isian serta token', async () => {
    submit.mockResolvedValue(rejected('invalid', { pesan: 'pesan minimal 5 karakter' }));
    const user = userEvent.setup();
    renderForm();
    await user.type(screen.getByLabelText('Nama'), 'Rani');
    await waitFor(() => {
      expect(widget.render).toHaveBeenCalled();
    });
    solveCheck('token-uji');
    await user.click(send());
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveFocus();
    expect(screen.getByRole('link', { name: /^Pesan: pesan minimal/ })).toHaveAttribute(
      'href',
      `#${screen.getByLabelText('Pesan').id}`,
    );
    expect(screen.getByLabelText('Pesan')).toHaveAccessibleDescription(
      /^Maksimal 2\.000 karakter\. Galat:\s*Pesan minimal 5 karakter\.$/,
    );
    expect(screen.getByLabelText('Nama')).toHaveValue('Rani');
    expect(hiddenToken()).toHaveValue('token-uji');
    expect(widget.reset).not.toHaveBeenCalled();
  });

  it('meminta pemeriksaan baru dan menawarkan WhatsApp bila layanan tidak tersedia', async () => {
    submit.mockResolvedValue(rejected('unavailable'));
    const user = userEvent.setup();
    renderForm();
    await user.click(screen.getByLabelText('Nama'));
    await waitFor(() => {
      expect(widget.render).toHaveBeenCalled();
    });
    solveCheck('token-uji');
    await user.click(send());
    expect(await screen.findByRole('link', { name: /Lanjutkan lewat WhatsApp/ })).toHaveAttribute(
      'href',
      'https://wa.me/628000',
    );
    expect(widget.reset).toHaveBeenCalledWith('widget-1');
    expect(hiddenToken()).toHaveValue('');
  });

  it('mengirim asal kunjungan lalu membuka halaman terima kasih', async () => {
    submit.mockResolvedValue({ status: 'sent' });
    sessionStorage.setItem('asal-kunjungan', JSON.stringify(['ig', 'bio', null]));
    const assign = vi.fn();
    vi.stubGlobal('location', { assign, hash: '' });
    const events: unknown[] = [];
    const listen = (event: Event) => events.push((event as CustomEvent).detail);
    document.addEventListener('ukur', listen);
    const user = userEvent.setup();
    renderForm();
    await user.type(screen.getByLabelText('Pesan'), 'Halo, saya butuh situs.');
    await user.click(send());
    await waitFor(() => {
      expect(assign).toHaveBeenCalledWith('/kontak/terima-kasih');
    });
    document.removeEventListener('ukur', listen);
    const data = submit.mock.calls[0]?.[1];
    expect(Object.fromEntries(data ?? [])).toMatchObject({
      formulir: 'formulir-bertanda-tangan',
      pesan: 'Halo, saya butuh situs.',
      utm_source: 'ig',
      utm_medium: 'bio',
      utm_campaign: '',
      situs_web: '',
    });
    expect(events).toEqual([{ event: 'form_submit_success', service: null }]);
  });

  it('memberi tombol muat ulang saat pemeriksaan bot gagal dimuat', async () => {
    load.mockRejectedValueOnce(new Error('diblokir'));
    const user = userEvent.setup();
    renderForm();
    await user.click(screen.getByLabelText('Nama'));
    await user.click(await screen.findByRole('button', { name: 'Muat ulang pemeriksaan' }));
    await waitFor(() => {
      expect(widget.render).toHaveBeenCalledTimes(1);
    });
    const options = solveCheck('token-uji');
    act(() => {
      expect(options?.['error-callback']()).toBe(true);
    });
    expect(screen.getByRole('alert')).toHaveTextContent('Pemeriksaan bot tidak dapat dimuat.');
    expect(hiddenToken()).toHaveValue('');
  });
});
