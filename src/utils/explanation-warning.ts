const AI_SCRATCHPAD_PATTERNS: readonly RegExp[] = [
  /\bralat\s+hitung\b/i,
  /\bcek\s+ulang\s+opsi\b/i,
  /\bsetel\s+kunci\b/i,
  /\bsesuaikan\s+opsi\b/i,
  /\bubah\s+soal\b/i,
  /\bmari\s+hitung\s+ulang\b/i,
  /\bsebenarnya\s+jawaban\b/i,
  /\btunggu\s*,\s*ada\s+kesalahan\b/i,
  /\bralat\s*[,:]/i,
];

export const AI_SCRATCHPAD_WARNING_TEXT =
  'Pembahasan ini mengandung pola ralat mentah AI — cek ulang sebelum menghafal.';

export function detectAiScratchpadWarning(text: string): boolean {
  if (!text) return false;
  return AI_SCRATCHPAD_PATTERNS.some((re) => re.test(text));
}
