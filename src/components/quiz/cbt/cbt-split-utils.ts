import type { Passage, Question, SubtestCode } from '../../../types/snbt';
import { normalizeSubtestCode } from '../../../utils/subtest-code';

const READING_SUBTESTS = new Set<SubtestCode>(['LIP', 'LBE', 'PBM', 'PPU']);
const LONG_STIMULUS_CHARS = 280;

export interface DesktopSplitContent {
  isSplitPane: boolean;
  passage: Passage | null;
  stimulusText: string | null;
  displayQuestion: Question;
}

export function resolveDesktopSplitContent(
  question: Question,
  passage: Passage | null,
  subtestCode: SubtestCode,
): DesktopSplitContent {
  const canonicalCode = normalizeSubtestCode(subtestCode) ?? subtestCode;
  if (passage) {
    const isLongPassage = passage.content.trim().length > LONG_STIMULUS_CHARS;
    const isReadingSubtest = READING_SUBTESTS.has(canonicalCode);
    return {
      isSplitPane: isLongPassage || isReadingSubtest,
      passage,
      stimulusText: null,
      displayQuestion: question,
    };
  }

  const trimmedPrompt = question.prompt.trim();
  if (trimmedPrompt.length > LONG_STIMULUS_CHARS && !trimmedPrompt.includes('$$')) {
    const blocks = trimmedPrompt
      .split(/\n{2,}/)
      .map((block) => block.trim())
      .filter(Boolean);

    if (blocks.length >= 2) {
      const promptTail = blocks[blocks.length - 1];
      const stimulusText = blocks.slice(0, -1).join('\n\n');
      const minStimulus = READING_SUBTESTS.has(canonicalCode) ? 180 : LONG_STIMULUS_CHARS + 1;
      if (stimulusText.length >= minStimulus && promptTail.length >= 15) {
        return {
          isSplitPane: true,
          passage: null,
          stimulusText,
          displayQuestion: { ...question, prompt: promptTail },
        };
      }
    }
  }

  return {
    isSplitPane: false,
    passage: null,
    stimulusText: null,
    displayQuestion: question,
  };
}
