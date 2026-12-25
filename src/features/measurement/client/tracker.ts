import { EVENTS_ENDPOINT, VITALS_SAMPLE_RATE, type EventName } from '../model';
import { readAttribution, rememberAttribution } from './attribution';
import { sendBeacon } from './send-beacon';
import { SIGNAL, type SignalDetail } from './signal';

const DESKTOP = '(min-width: 64rem)';
const SCROLL_SHARE = 0.75;
const VISIBLE_SHARE = 0.5;

export interface Tracker {
  visit: (path: string) => void;
  stop: () => void;
}

function serviceOf(element: Element): string | null {
  return element.closest<HTMLElement>('[data-layanan]')?.dataset.layanan ?? null;
}

function mostlyVisible({ intersectionRatio, intersectionRect }: IntersectionObserverEntry) {
  return (
    intersectionRatio >= VISIBLE_SHARE || intersectionRect.height >= innerHeight * VISIBLE_SHARE
  );
}

export function startTracker(): Tracker {
  rememberAttribution();
  const controller = new AbortController();
  const { signal } = controller;
  let path = '';
  let scrolled = false;

  const emit = (event: EventName, service: string | null = null) => {
    sendBeacon(EVENTS_ENDPOINT, {
      event,
      path,
      service,
      source: readAttribution()?.source ?? null,
      device: matchMedia(DESKTOP).matches ? 'desktop' : 'mobile',
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!(entry.target instanceof HTMLElement) || !mostlyVisible(entry)) continue;
        observer.unobserve(entry.target);
        emit(entry.target.dataset.ukur as EventName, serviceOf(entry.target));
      }
    },
    { threshold: [0, 0.1, 0.2, 0.3, 0.4, VISIBLE_SHARE] },
  );

  document.addEventListener(
    'click',
    ({ target }) => {
      const link = target instanceof Element ? target.closest('a') : null;
      if (link === null) return;
      if (link.hostname === 'wa.me') emit('wa_click', serviceOf(link));
      else if (link.origin === location.origin && link.pathname.startsWith('/portofolio/')) {
        emit('portfolio_click');
      }
    },
    { capture: true, signal },
  );
  document.addEventListener(
    SIGNAL,
    (event) => {
      const { event: name, service } = (event as CustomEvent<SignalDetail>).detail;
      emit(name, service);
    },
    { signal },
  );
  addEventListener(
    'scroll',
    () => {
      const reached = scrollY + innerHeight >= document.documentElement.scrollHeight * SCROLL_SHARE;
      if (scrolled || scrollY === 0 || !reached) return;
      scrolled = true;
      emit('scroll_75');
    },
    { passive: true, signal },
  );

  if (Math.random() < VITALS_SAMPLE_RATE) {
    void import('./vitals').then(({ reportVitals }) => {
      reportVitals(location.pathname);
    });
  }

  return {
    visit: (next) => {
      path = next;
      scrolled = false;
      observer.disconnect();
      for (const element of document.querySelectorAll('[data-ukur]')) observer.observe(element);
      const service = document.querySelector<HTMLElement>('main[data-layanan]')?.dataset.layanan;
      if (service !== undefined) emit('service_view', service);
    },
    stop: () => {
      controller.abort();
      observer.disconnect();
    },
  };
}
