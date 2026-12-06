export type ReadingTheme = 'light' | 'sepia' | 'dark';
export type FontScale = 'sm' | 'md' | 'lg';

export interface AppearancePrefs {
  readingTheme: ReadingTheme;
  fontScale: FontScale;
}

export const APPEARANCE_STORAGE_KEY = 'karsa:appearance:v1';

export const DEFAULT_APPEARANCE: AppearancePrefs = {
  readingTheme: 'light',
  fontScale: 'md',
};

export const STATUS_BAR_THEME_CONFIG: Record<
  ReadingTheme,
  { backgroundColor: string; isDarkText: boolean }
> = {
  light: { backgroundColor: '#E4E9F7', isDarkText: true },
  sepia: { backgroundColor: '#F4ECD8', isDarkText: true },
  dark: { backgroundColor: '#0F172A', isDarkText: false },
};

const VALID_THEMES = new Set<ReadingTheme>(['light', 'sepia', 'dark']);
const VALID_SCALES = new Set<FontScale>(['sm', 'md', 'lg']);

export function parseAppearancePrefs(raw: unknown): AppearancePrefs {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_APPEARANCE };
  }
  const obj = raw as Record<string, unknown>;
  const readingTheme: ReadingTheme =
    typeof obj.readingTheme === 'string' && VALID_THEMES.has(obj.readingTheme as ReadingTheme)
      ? (obj.readingTheme as ReadingTheme)
      : DEFAULT_APPEARANCE.readingTheme;
  const fontScale: FontScale =
    typeof obj.fontScale === 'string' && VALID_SCALES.has(obj.fontScale as FontScale)
      ? (obj.fontScale as FontScale)
      : DEFAULT_APPEARANCE.fontScale;
  return { readingTheme, fontScale };
}

function readStoredPrefs(): AppearancePrefs {
  if (typeof window === 'undefined') return { ...DEFAULT_APPEARANCE };
  try {
    const raw = window.localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_APPEARANCE };
    return parseAppearancePrefs(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_APPEARANCE };
  }
}

let currentPrefs: AppearancePrefs = readStoredPrefs();
const listeners = new Set<() => void>();

export function applyAppearanceAttributes(prefs: AppearancePrefs): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = prefs.readingTheme;
  document.documentElement.dataset.fontScale = prefs.fontScale;
}

function persistAndNotify(next: AppearancePrefs): void {
  currentPrefs = next;
  applyAppearanceAttributes(next);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota or private-mode errors.
    }
  }
  listeners.forEach((listener) => listener());
}

export function initAppearanceOnBoot(): AppearancePrefs {
  currentPrefs = readStoredPrefs();
  applyAppearanceAttributes(currentPrefs);
  return currentPrefs;
}

export function getAppearancePrefs(): AppearancePrefs {
  return currentPrefs;
}

export function setReadingTheme(readingTheme: ReadingTheme): void {
  if (currentPrefs.readingTheme === readingTheme) return;
  persistAndNotify({ ...currentPrefs, readingTheme });
}

export function setFontScale(fontScale: FontScale): void {
  if (currentPrefs.fontScale === fontScale) return;
  persistAndNotify({ ...currentPrefs, fontScale });
}

export function subscribeAppearance(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
