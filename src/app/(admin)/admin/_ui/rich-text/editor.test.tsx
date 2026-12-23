import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { richTextSchema, type RichTextProfile } from '@/features/content/rich-text/schema';
import type { RichTextDoc } from '@/features/content/rich-text/types';
import RichTextEditor from './editor';

vi.mock('../media/media-picker', () => ({ MediaPicker: () => null }));
vi.mock('./internal-link-search', () => ({ InternalLinkSearch: () => null }));

const empty: RichTextDoc = { type: 'doc', content: [{ type: 'paragraph' }] };
const seen = vi.fn<(doc: RichTextDoc) => void>();

function Harness({ profile }: Readonly<{ profile: RichTextProfile }>) {
  const [value, setValue] = useState<RichTextDoc>(empty);
  return (
    <RichTextEditor
      id="isian-body"
      label="Isi artikel"
      describedBy={undefined}
      invalid={false}
      profile={profile}
      placeholder="Tulis di sini"
      entity="artikel"
      value={value}
      onChange={(doc) => {
        setValue(doc);
        seen(doc);
      }}
    />
  );
}

beforeAll(() => {
  const rect = new DOMRect(0, 0, 10, 10);
  Range.prototype.getBoundingClientRect = () => rect;
  Range.prototype.getClientRects = () => [rect] as unknown as DOMRectList;
  document.elementFromPoint = () => null;
});

async function open(profile: RichTextProfile) {
  seen.mockClear();
  const user = userEvent.setup();
  render(<Harness profile={profile} />);
  const toolbar = await screen.findByRole('toolbar', { name: 'Bilah alat Isi artikel' });
  return { user, toolbar, body: screen.getByRole('textbox', { name: 'Isi artikel' }) };
}

function paste(target: HTMLElement, html: string) {
  const event = new Event('paste', { bubbles: true, cancelable: true });
  Object.assign(event, {
    clipboardData: {
      getData: (type: string) => (type === 'text/html' ? html : ''),
      items: [],
      files: [],
      types: ['text/html'],
    },
  });
  act(() => {
    target.dispatchEvent(event);
  });
}

describe('bilah alat editor', () => {
  it('hanya satu tombol berada pada urutan tab dan panah memindah fokus', async () => {
    const { user, toolbar } = await open('full');
    const buttons = within(toolbar).getAllByRole('button');
    expect(buttons.filter((button) => button.tabIndex === 0)).toHaveLength(1);
    act(() => {
      buttons[0]?.focus();
    });
    await user.keyboard('{ArrowRight}');
    expect(buttons[1]).toHaveFocus();
    expect(buttons[1]).toHaveAttribute('tabindex', '0');
    expect(buttons[0]).toHaveAttribute('tabindex', '-1');
    await user.keyboard('{End}');
    expect(buttons.at(-1)).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(buttons[0]).toHaveFocus();
    await user.keyboard('{ArrowLeft}{Home}');
    expect(buttons[0]).toHaveFocus();
  });

  it('menandai format aktif dan menghasilkan dokumen yang lolos skema server', async () => {
    const { user, toolbar } = await open('full');
    const heading = within(toolbar).getByRole('button', { name: 'Judul bagian (H2)' });
    expect(heading).toHaveAttribute('aria-pressed', 'false');
    await user.click(heading);
    await waitFor(() => {
      expect(heading).toHaveAttribute('aria-pressed', 'true');
    });
    const last = seen.mock.lastCall?.[0];
    expect(last?.content[0]).toMatchObject({ type: 'heading', attrs: { level: 2 } });
  });

  it('menyediakan hanya tautan dan daftar pada profil terbatas', async () => {
    const { toolbar } = await open('limited');
    expect(
      within(toolbar)
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label')),
    ).toEqual(['Urungkan', 'Ulangi', 'Tautan', 'Daftar poin', 'Daftar angka']);
  });
});

describe('tempel', () => {
  it('membuang naskah, gaya, gambar luar, dan H1 dari HTML yang ditempel', async () => {
    const { body } = await open('full');
    paste(
      body,
      '<h1 style="color:red" onclick="alert(1)">Judul</h1><script>alert(1)</script>' +
        '<p>Isi <a href="javascript:alert(1)">klik</a> <b>tebal</b></p>' +
        '<img src="https://jahat.test/x.png" onerror="alert(1)"><iframe src="https://jahat.test"></iframe>',
    );
    await waitFor(() => {
      expect(seen).toHaveBeenCalled();
    });
    const doc = seen.mock.lastCall?.[0];
    const text = JSON.stringify(doc);
    expect(text).toContain('Isi ');
    expect(text).not.toMatch(/javascript:|alert\(1\)|jahat\.test|onerror|style/);
    expect(text).not.toContain('"level":1');
    expect(richTextSchema('full').safeParse(doc).success).toBe(true);
    expect(body.querySelector('script, iframe, img, h1, [style], [onclick]')).toBeNull();
  });
});
