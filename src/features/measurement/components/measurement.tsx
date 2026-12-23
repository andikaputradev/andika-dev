'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { declinesMeasurement } from '../client/consent';
import type { Tracker } from '../client/tracker';

export function Measurement() {
  const path = usePathname();
  const latest = useRef(path);
  const tracker = useRef<Tracker>(undefined);

  useEffect(() => {
    latest.current = path;
    tracker.current?.visit(path);
  }, [path]);

  useEffect(() => {
    if (declinesMeasurement()) return;
    let live = true;
    const start = async () => {
      const { startTracker } = await import('../client/tracker');
      if (!live) return;
      tracker.current = startTracker();
      tracker.current.visit(latest.current);
    };
    const begin = () => {
      void start();
    };
    if (document.readyState === 'complete') begin();
    else window.addEventListener('load', begin, { once: true });
    return () => {
      live = false;
      window.removeEventListener('load', begin);
      tracker.current?.stop();
      tracker.current = undefined;
    };
  }, []);

  return null;
}
