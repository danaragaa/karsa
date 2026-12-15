import { useEffect, useRef } from 'react';
import type { OptionKey } from '../../../utils/option-elimination';

export type CbtShortcutAction =
  | { type: 'select_option'; key: OptionKey }
  | { type: 'prev' }
  | { type: 'next' }
  | { type: 'toggle_doubt' };

export interface ShortcutTargetLike {
  tagName?: string | null;
  isContentEditable?: boolean | null;
  closest?: ((selector: string) => unknown) | null;
  closestEditable?: boolean | null;
}

export interface ShortcutEventLike {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  repeat?: boolean;
  target?: ShortcutTargetLike | EventTarget | null;
}

const DIGIT_TO_KEY: Record<string, OptionKey> = {
  '1': 'A',
  '2': 'B',
  '3': 'C',
  '4': 'D',
  '5': 'E',
};

const LETTER_KEYS = new Set<OptionKey>(['A', 'B', 'C', 'D', 'E']);
const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

export function isEditableTarget(target: ShortcutTargetLike | EventTarget | null | undefined): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as ShortcutTargetLike;
  const tag = typeof el.tagName === 'string' ? el.tagName.toUpperCase() : '';
  if (EDITABLE_TAGS.has(tag)) return true;
  if (el.isContentEditable === true || el.closestEditable === true) return true;
  if (typeof el.closest === 'function') {
    return Boolean(el.closest('[contenteditable="true"]'));
  }
  return false;
}

export function resolveCbtShortcutAction(event: ShortcutEventLike): CbtShortcutAction | null {
  if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return null;
  if (isEditableTarget(event.target)) return null;

  if (event.key === 'ArrowLeft') return { type: 'prev' };
  if (event.key === 'ArrowRight') return { type: 'next' };

  const upper = event.key.toUpperCase();
  if (upper === 'R') return { type: 'toggle_doubt' };

  if (DIGIT_TO_KEY[event.key]) {
    return { type: 'select_option', key: DIGIT_TO_KEY[event.key] };
  }
  if (LETTER_KEYS.has(upper as OptionKey)) {
    return { type: 'select_option', key: upper as OptionKey };
  }
  return null;
}

interface UseDesktopCbtShortcutsParams {
  enabled: boolean;
  canSelectOption: boolean;
  onSelectOption: (key: OptionKey) => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleDoubt: () => void;
}

export function useDesktopCbtShortcuts(params: UseDesktopCbtShortcutsParams): void {
  const latestRef = useRef(params);
  useEffect(() => {
    latestRef.current = params;
  });

  useEffect(() => {
    if (!params.enabled || typeof window === 'undefined') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const cur = latestRef.current;
      if (!cur.enabled) return;

      const action = resolveCbtShortcutAction(event);
      if (!action) return;

      if (action.type === 'select_option') {
        if (!cur.canSelectOption) return;
        event.preventDefault();
        cur.onSelectOption(action.key);
        return;
      }

      event.preventDefault();
      if (action.type === 'prev') cur.onPrev();
      else if (action.type === 'next') cur.onNext();
      else cur.onToggleDoubt();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [params.enabled]);
}
