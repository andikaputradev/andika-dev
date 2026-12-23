import { onCLS, onINP, onLCP, type Metric } from 'web-vitals';
import { VITALS_ENDPOINT } from '../model';
import { sendBeacon } from './send-beacon';

export function reportVitals(path: string): void {
  const latest = new Map<Metric['name'], number>();
  let sent = false;
  const keep = ({ name, value }: Metric) => {
    latest.set(name, value);
  };
  onLCP(keep);
  onINP(keep);
  onCLS(keep);
  addEventListener('visibilitychange', () => {
    if (sent || document.visibilityState !== 'hidden' || latest.size === 0) return;
    sent = true;
    sendBeacon(VITALS_ENDPOINT, {
      path,
      samples: [...latest].map(([metric, value]) => ({ metric, value })),
    });
  });
}
