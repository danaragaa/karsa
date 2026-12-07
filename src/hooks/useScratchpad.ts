import { useCallback, useState } from 'react';
import {
  appendStroke,
  clearQuestionStrokes,
  hasQuestionStrokes,
  undoLastStroke,
  type ScratchpadMap,
  type ScratchStroke,
} from '../utils/scratchpad-strokes';

const EMPTY_STROKES: ScratchStroke[] = [];

export interface ScratchpadController {
  isOpen: boolean;
  openScratchpad: () => void;
  closeScratchpad: () => void;
  getStrokes: (questionId: string | null) => ScratchStroke[];
  hasStrokes: (questionId: string | null) => boolean;
  addStroke: (questionId: string, stroke: ScratchStroke) => void;
  undoStroke: (questionId: string) => void;
  clearStrokes: (questionId: string) => void;
}

export function useScratchpad(): ScratchpadController {
  const [isOpen, setIsOpen] = useState(false);
  const [strokesMap, setStrokesMap] = useState<ScratchpadMap>({});

  const openScratchpad = useCallback(() => setIsOpen(true), []);
  const closeScratchpad = useCallback(() => setIsOpen(false), []);

  const getStrokes = useCallback(
    (questionId: string | null) => (questionId ? (strokesMap[questionId] ?? EMPTY_STROKES) : EMPTY_STROKES),
    [strokesMap],
  );

  const hasStrokes = useCallback(
    (questionId: string | null) => hasQuestionStrokes(strokesMap, questionId),
    [strokesMap],
  );

  const addStroke = useCallback((questionId: string, stroke: ScratchStroke) => {
    setStrokesMap((prev) => appendStroke(prev, questionId, stroke));
  }, []);

  const undoStroke = useCallback((questionId: string) => {
    setStrokesMap((prev) => undoLastStroke(prev, questionId));
  }, []);

  const clearStrokes = useCallback((questionId: string) => {
    setStrokesMap((prev) => clearQuestionStrokes(prev, questionId));
  }, []);

  return {
    isOpen,
    openScratchpad,
    closeScratchpad,
    getStrokes,
    hasStrokes,
    addStroke,
    undoStroke,
    clearStrokes,
  };
}
