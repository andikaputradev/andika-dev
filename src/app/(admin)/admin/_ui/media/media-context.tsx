'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { MediaDto } from '@/features/media/model';

interface MediaLibrary {
  media: ReadonlyMap<string, MediaDto>;
  remember: (...items: MediaDto[]) => void;
  videoEnabled: boolean;
}

const MediaContext = createContext<MediaLibrary | null>(null);

export function useMediaLibrary(): MediaLibrary {
  const library = useContext(MediaContext);
  if (library === null) throw new Error('useMediaLibrary memerlukan MediaLibraryProvider');
  return library;
}

export function MediaLibraryProvider({
  initial,
  videoEnabled,
  children,
}: Readonly<{ initial: readonly MediaDto[]; videoEnabled: boolean; children: ReactNode }>) {
  const [media, setMedia] = useState<ReadonlyMap<string, MediaDto>>(
    () => new Map(initial.map((item) => [item.id, item])),
  );
  const remember = useCallback((...items: MediaDto[]) => {
    setMedia((current) => new Map([...current, ...items.map((item) => [item.id, item] as const)]));
  }, []);
  const value = useMemo(() => ({ media, remember, videoEnabled }), [media, remember, videoEnabled]);
  return <MediaContext value={value}>{children}</MediaContext>;
}
