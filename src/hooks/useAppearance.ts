import { useCallback, useSyncExternalStore } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import {
  DEFAULT_APPEARANCE,
  STATUS_BAR_THEME_CONFIG,
  getAppearancePrefs,
  setFontScale as updateFontScale,
  setReadingTheme as updateReadingTheme,
  subscribeAppearance,
  type FontScale,
  type ReadingTheme,
} from '../utils/appearance';

export function syncNativeStatusBar(theme: ReadingTheme): void {
  if (!Capacitor.isNativePlatform()) return;
  const cfg = STATUS_BAR_THEME_CONFIG[theme];
  void StatusBar.setStyle({
    style: cfg.isDarkText ? Style.Light : Style.Dark,
  }).catch(() => {});
  void StatusBar.setBackgroundColor({ color: cfg.backgroundColor }).catch(() => {});
}

export function useAppearance() {
  const prefs = useSyncExternalStore(
    subscribeAppearance,
    getAppearancePrefs,
    () => DEFAULT_APPEARANCE,
  );

  const setReadingTheme = useCallback((theme: ReadingTheme) => {
    updateReadingTheme(theme);
    syncNativeStatusBar(theme);
  }, []);

  const setFontScale = useCallback((scale: FontScale) => {
    updateFontScale(scale);
  }, []);

  return {
    readingTheme: prefs.readingTheme,
    fontScale: prefs.fontScale,
    setReadingTheme,
    setFontScale,
  };
}
