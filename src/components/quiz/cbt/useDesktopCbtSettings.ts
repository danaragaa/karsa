import { useCallback, useEffect, useState } from 'react';
import type { FontScale } from '../../../utils/appearance';

export interface DesktopCbtSettings {
  fontScale: FontScale;
  participantName: string;
  participantNumber: string;
  cbtDesktopEnabled: boolean;
  practiceCbtEnabled: boolean;
}

export const DESKTOP_CBT_STORAGE_KEY = 'karsa:desktop-cbt:v1';
export const DEFAULT_PARTICIPANT_NAME = 'Raga';
export const DEFAULT_PARTICIPANT_NUMBER = '27-0102-0019';

const VALID_SCALES = new Set<FontScale>(['sm', 'md', 'lg']);

export const DEFAULT_DESKTOP_CBT_SETTINGS: DesktopCbtSettings = {
  fontScale: 'md',
  participantName: DEFAULT_PARTICIPANT_NAME,
  participantNumber: DEFAULT_PARTICIPANT_NUMBER,
  cbtDesktopEnabled: true,
  practiceCbtEnabled: false,
};

function sanitizeText(raw: unknown, fallback: string, maxLength: number): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim().slice(0, maxLength);
  return trimmed.length > 0 ? trimmed : fallback;
}

export function parseDesktopCbtSettings(raw: unknown): DesktopCbtSettings {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_DESKTOP_CBT_SETTINGS };
  }
  const obj = raw as Record<string, unknown>;
  const fontScale: FontScale =
    typeof obj.fontScale === 'string' && VALID_SCALES.has(obj.fontScale as FontScale)
      ? (obj.fontScale as FontScale)
      : DEFAULT_DESKTOP_CBT_SETTINGS.fontScale;

  return {
    fontScale,
    participantName: sanitizeText(obj.participantName, DEFAULT_PARTICIPANT_NAME, 48),
    participantNumber: sanitizeText(obj.participantNumber, DEFAULT_PARTICIPANT_NUMBER, 24),
    cbtDesktopEnabled:
      typeof obj.cbtDesktopEnabled === 'boolean'
        ? obj.cbtDesktopEnabled
        : DEFAULT_DESKTOP_CBT_SETTINGS.cbtDesktopEnabled,
    practiceCbtEnabled:
      typeof obj.practiceCbtEnabled === 'boolean'
        ? obj.practiceCbtEnabled
        : DEFAULT_DESKTOP_CBT_SETTINGS.practiceCbtEnabled,
  };
}

function readStoredSettings(): DesktopCbtSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_DESKTOP_CBT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(DESKTOP_CBT_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DESKTOP_CBT_SETTINGS };
    return parseDesktopCbtSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_DESKTOP_CBT_SETTINGS };
  }
}

function persistSettings(next: DesktopCbtSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DESKTOP_CBT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

function useIsDesktopViewport(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mql.matches);
    sync();
    mql.addEventListener('change', sync);
    return () => mql.removeEventListener('change', sync);
  }, []);

  return isDesktop;
}

export function useDesktopCbtSettings(isSimulation: boolean) {
  const [settings, setSettings] = useState<DesktopCbtSettings>(readStoredSettings);
  const isDesktopViewport = useIsDesktopViewport();

  const updateSettings = useCallback(
    (updater: (prev: DesktopCbtSettings) => DesktopCbtSettings) => {
      setSettings((prev) => {
        const next = updater(prev);
        persistSettings(next);
        return next;
      });
    },
    [],
  );

  const setFontScale = useCallback(
    (fontScale: FontScale) => {
      updateSettings((prev) => ({ ...prev, fontScale }));
    },
    [updateSettings],
  );

  const setParticipantProfile = useCallback(
    (name: string, number: string) => {
      updateSettings((prev) => ({
        ...prev,
        participantName: sanitizeText(name, DEFAULT_PARTICIPANT_NAME, 48),
        participantNumber: sanitizeText(number, DEFAULT_PARTICIPANT_NUMBER, 24),
      }));
    },
    [updateSettings],
  );

  const cbtDesktopEnabled = isSimulation
    ? settings.cbtDesktopEnabled
    : settings.practiceCbtEnabled;

  const setCbtDesktopEnabled = useCallback(
    (enabled: boolean) => {
      updateSettings((prev) =>
        isSimulation
          ? { ...prev, cbtDesktopEnabled: enabled }
          : { ...prev, practiceCbtEnabled: enabled },
      );
    },
    [isSimulation, updateSettings],
  );

  const toggleCbtDesktop = useCallback(() => {
    setCbtDesktopEnabled(!cbtDesktopEnabled);
  }, [cbtDesktopEnabled, setCbtDesktopEnabled]);

  return {
    fontScale: settings.fontScale,
    participantName: settings.participantName,
    participantNumber: settings.participantNumber,
    cbtDesktopEnabled,
    isDesktopViewport,
    isDesktopCbtActive: isDesktopViewport && cbtDesktopEnabled,
    setFontScale,
    setParticipantProfile,
    setCbtDesktopEnabled,
    toggleCbtDesktop,
  };
}
