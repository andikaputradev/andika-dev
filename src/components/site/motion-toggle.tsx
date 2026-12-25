'use client';

import { useEffect, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'kurangi-animasi';
const CHANGE_EVENT = 'kurangi-animasi-berubah';

function savesData(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return connection?.saveData === true;
}

function read(): boolean {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === null ? savesData() : stored === 'ya';
  } catch {
    return savesData();
  }
}

function subscribe(onChange: () => void): () => void {
  addEventListener('storage', onChange);
  addEventListener(CHANGE_EVENT, onChange);
  return () => {
    removeEventListener('storage', onChange);
    removeEventListener(CHANGE_EVENT, onChange);
  };
}

function save(reduced: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, reduced ? 'ya' : 'tidak');
  } catch {
    return;
  } finally {
    dispatchEvent(new Event(CHANGE_EVENT));
  }
}

export function MotionToggle() {
  const reduced = useSyncExternalStore(subscribe, read, () => false);

  useEffect(() => {
    if (reduced) document.documentElement.dataset.motion = 'reduced';
    else delete document.documentElement.dataset.motion;
  }, [reduced]);

  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        checked={reduced}
        onChange={(event) => {
          save(event.target.checked);
        }}
        className="size-5 accent-action"
      />
      Kurangi animasi
    </label>
  );
}
