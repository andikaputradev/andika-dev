import { act, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readAttribution, rememberAttribution } from '../client/attribution';
import { signal } from '../client/signal';
import { Measurement } from './measurement';

const route = vi.hoisted(() => ({ path: '/jasa/pembuatan-website' }));
const vitals = vi.hoisted(
  (): { report: Record<string, (metric: { name: string; value: number }) => void> } => ({
    report: {},
  }),
);

vi.mock('next/navigation', () => ({ usePathname: () => route.path }));
vi.mock('web-vitals', () => ({
  onLCP: (keep: never) => (vitals.report['LCP'] = keep),
  onINP: (keep: never) => (vitals.report['INP'] = keep),
  onCLS: (keep: never) => (vitals.report['CLS'] = keep),
}));

class FakeObserver {
  static latest: FakeObserver | undefined;
  readonly targets = new Set<Element>();

  constructor(private readonly notify: IntersectionObserverCallback) {
    FakeObserver.latest = this;
  }

  observe = (target: Element) => this.targets.add(target);
  unobserve = (target: Element) => this.targets.delete(target);
  disconnect = () => {
    this.targets.clear();
  };

  show(target: Element, ratio: number, height = 10) {
    const entry = { target, intersectionRatio: ratio, intersectionRect: { height } };
    this.notify([entry as IntersectionObserverEntry], this as unknown as IntersectionObserver);
  }
}

const sent: { endpoint: string; body: Promise<unknown> }[] = [];
const bodies = async () => Promise.all(sent.map(({ body }) => body));
const events = async () =>
  (await bodies()).map((body) => (body as { event?: string }).event).filter(Boolean);

async function readBlob(blob: Blob): Promise<unknown> {
  const text = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.readAsText(blob);
  });
  return JSON.parse(text) as unknown;
}

function setNavigator(values: Record<string, unknown>) {
  for (const [name, value] of Object.entries(values)) {
    Object.defineProperty(navigator, name, { value, configurable: true });
  }
}

const links = {
  WhatsApp: 'https://wa.me/628000',
  Contoh: '/portofolio/contoh',
  FAQ: '/faq',
};

function Page() {
  return (
    <>
      <main data-layanan="pembuatan-website">
        <section data-ukur="price_view">Harga</section>
        {Object.entries(links).map(([label, href]) => (
          <a key={label} href={href}>
            {label}
          </a>
        ))}
      </main>
      <Measurement />
    </>
  );
}

function click(link: Element | null) {
  link?.addEventListener(
    'click',
    (event) => {
      event.preventDefault();
    },
    { once: true },
  );
  link?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
}

beforeEach(() => {
  route.path = '/jasa/pembuatan-website';
  sent.length = 0;
  sessionStorage.clear();
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  vi.spyOn(Math, 'random').mockReturnValue(0.5);
  setNavigator({
    doNotTrack: null,
    globalPrivacyControl: false,
    sendBeacon: (endpoint: string, blob: Blob) => sent.push({ endpoint, body: readBlob(blob) }) > 0,
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  history.replaceState(null, '', '/');
});

const started = () =>
  waitFor(() => {
    expect(sent.length).toBeGreaterThan(0);
  });

describe('Measurement', () => {
  it('mencatat tampilan layanan, klik WhatsApp, dan klik contoh dengan asalnya', async () => {
    history.replaceState(null, '', '/?utm_source=IG&utm_medium=bio');
    const { container } = render(<Page />);
    await started();
    click(container.querySelector('a[href^="https://wa.me"]'));
    click(container.querySelector('a[href="/portofolio/contoh"]'));
    click(container.querySelector('a[href="/faq"]'));
    signal('form_submit_error');
    const common = { path: '/jasa/pembuatan-website', source: 'ig', device: 'mobile' };
    expect(await bodies()).toEqual([
      { event: 'service_view', service: 'pembuatan-website', ...common },
      { event: 'wa_click', service: 'pembuatan-website', ...common },
      { event: 'portfolio_click', service: null, ...common },
      { event: 'form_submit_error', service: null, ...common },
    ]);
    expect(new Set(sent.map(({ endpoint }) => endpoint))).toEqual(new Set(['/api/events']));
  });

  it('mencatat bagian harga sekali saat setengahnya terlihat', async () => {
    const { container } = render(<Page />);
    await started();
    const price = container.querySelector('[data-ukur]') as Element;
    FakeObserver.latest?.show(price, 0.2);
    expect(await events()).toEqual(['service_view']);
    FakeObserver.latest?.show(price, 0.2, innerHeight);
    expect(await events()).toEqual(['service_view', 'price_view']);
    expect(FakeObserver.latest?.targets.size).toBe(0);
  });

  it('mencatat gulir 75 persen sekali per halaman, dan berhenti setelah dilepas', async () => {
    const { rerender, unmount } = render(<Page />);
    await started();
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      value: innerHeight * 2,
      configurable: true,
    });
    const scrollTo = (value: number) => {
      vi.stubGlobal('scrollY', value);
      window.dispatchEvent(new Event('scroll'));
    };
    scrollTo(innerHeight * 0.1);
    scrollTo(innerHeight * 0.6);
    scrollTo(innerHeight * 0.7);
    expect(await events()).toEqual(['service_view', 'scroll_75']);
    route.path = '/harga';
    act(() => {
      rerender(<Page />);
    });
    scrollTo(innerHeight * 0.6);
    expect((await bodies()).at(-1)).toMatchObject({ event: 'scroll_75', path: '/harga' });
    unmount();
    const before = sent.length;
    signal('form_view');
    expect(sent).toHaveLength(before);
  });

  it('mengirim web vitals sekali saat halaman disembunyikan untuk kunjungan tersampel', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.01);
    render(<Page />);
    await waitFor(() => {
      expect(vitals.report).toHaveProperty('CLS');
    });
    vitals.report['LCP']?.({ name: 'LCP', value: 1800 });
    vitals.report['LCP']?.({ name: 'LCP', value: 2100 });
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    window.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('visibilitychange'));
    const reports = sent.filter(({ endpoint }) => endpoint === '/api/vitals');
    expect(await Promise.all(reports.map(({ body }) => body))).toEqual([
      { path: '/', samples: [{ metric: 'LCP', value: 2100 }] },
    ]);
  });

  it.each([{ doNotTrack: '1' }, { globalPrivacyControl: true }])(
    'tidak mencatat apa pun bila peramban menolak dilacak (%j)',
    async (preference) => {
      setNavigator(preference);
      render(<Page />);
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(sent).toEqual([]);
      expect(sessionStorage).toHaveLength(0);
    },
  );
});

describe('asal kunjungan', () => {
  const arriveFrom = (referrer: string) => {
    vi.spyOn(document, 'referrer', 'get').mockReturnValue(referrer);
    rememberAttribution();
    return readAttribution();
  };

  it('mendahulukan parameter kampanye, lalu perujuk pertama dari situs lain', () => {
    expect(arriveFrom('')).toBeNull();
    expect(arriveFrom(`${location.origin}/blog`)).toBeNull();
    const referral = { source: 'www.google.com', medium: 'referral', campaign: null };
    expect(arriveFrom('https://www.google.com/')).toEqual(referral);
    expect(arriveFrom('https://www.bing.com/')).toEqual(referral);
    history.replaceState(null, '', '/?utm_source=ig&utm_campaign=promo');
    expect(arriveFrom('')).toEqual({ source: 'ig', medium: null, campaign: 'promo' });
  });

  it('mengabaikan simpanan yang rusak', () => {
    for (const value of ['bukan json', '{}', '["<skrip>"]']) {
      sessionStorage.setItem('asal-kunjungan', value);
      expect(readAttribution()).toBeNull();
    }
  });
});
