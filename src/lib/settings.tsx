import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { readStored } from './storage';

export interface Settings {
  accent: string;
  fontSize: number;
  reduceMotion: boolean;
}

export const DEFAULT_SETTINGS: Settings = { accent: '#a8c7fa', fontSize: 17, reduceMotion: false };
export const ACCENT_COLORS = ['#a8c7fa', '#fdd663', '#a6e3a1', '#f5b3d8', '#c4b5fd', '#f9c58d'];

const KEY = 'blog:settings';

interface Ctx {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
}

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => ({
    ...DEFAULT_SETTINGS,
    ...readStored<Partial<Settings>>(KEY, {}),
  }));

  // 設定値をCSS変数とbodyのクラスに反映し、保存する
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--accent', settings.accent);
    root.style.setProperty('--accent-soft', `color-mix(in srgb, ${settings.accent} 14%, transparent)`);
    root.style.setProperty('--reader-fs', `${settings.fontSize}px`);
    root.classList.toggle('reduce-motion', settings.reduceMotion);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(settings));
    } catch {
      /* ignore */
    }
  }, [settings]);

  const update = useCallback((patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })), []);
  const reset = useCallback(() => setSettings(DEFAULT_SETTINGS), []);
  const value = useMemo(() => ({ settings, update, reset }), [settings, update, reset]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Ctx {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
