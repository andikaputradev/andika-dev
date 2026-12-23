'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';

export interface CtaPreset {
  key: string;
  label: string;
}

interface EditorSettings {
  presets: readonly CtaPreset[];
  readOnly: boolean;
}

const SettingsContext = createContext<EditorSettings>({ presets: [], readOnly: false });

export function useEditorSettings(): EditorSettings {
  return useContext(SettingsContext);
}

export function EditorSettingsProvider({
  presets,
  readOnly,
  children,
}: Readonly<EditorSettings & { children: ReactNode }>) {
  const value = useMemo(() => ({ presets, readOnly }), [presets, readOnly]);
  return <SettingsContext value={value}>{children}</SettingsContext>;
}
