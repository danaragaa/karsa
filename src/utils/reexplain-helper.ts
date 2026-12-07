import type { Passage, Question, UserAnswer } from '../types/snbt';
import { mapGeminiHttpError } from './gemini-helpers.ts';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const REEXPLAIN_TIMEOUT_MS = 60_000;

export interface ReexplainPromptInput {
  question: Question;
  passage: Passage | null;
  userAnswer: UserAnswer | null;
}

export interface ReexplainRequestParams {
  prompt: string;
  apiKey: string;
  modelId: string;
  signal?: AbortSignal;
}

export type ReexplainOutcome =
  | { ok: true; text: string }
  | { ok: false; code: string; message: string };

function formatCorrectAndUserAnswer(
  question: Question,
  userAnswer: UserAnswer | null,
): string {
  if (question.type === 'single_choice') {
    const opts = question.options.map((o) => `${o.key}. ${o.text}`).join('\n');
    const picked =
      userAnswer?.type === 'single_choice'
        ? `Jawaban pengguna: Opsi ${userAnswer.selectedKey}`
        : 'Jawaban pengguna: Belum dijawab / sedang meninjau soal';
    return `Opsi Jawaban:\n${opts}\nKunci Benar: Opsi ${question.correctKey}\n${picked}`;
  }

  if (question.type === 'complex_table') {
    const rows = question.rows
      .map((r, i) => {
        const correctLabel = question.columns[r.correctColumnIndex];
        const pickedIdx =
          userAnswer?.type === 'complex_table' ? userAnswer.selections[r.id] : undefined;
        const pickedLabel =
          pickedIdx !== undefined ? question.columns[pickedIdx] : 'Belum dipilih';
        return `${i + 1}. "${r.statement}" -> Kunci: ${correctLabel} | Pengguna: ${pickedLabel}`;
      })
      .join('\n');
    return `Pernyataan Tabel (${question.columns[0]} / ${question.columns[1]}):\n${rows}`;
  }

  const picked =
    userAnswer?.type === 'short_answer' && userAnswer.value.trim()
      ? `Jawaban pengguna: "${userAnswer.value.trim()}"`
      : 'Jawaban pengguna: Belum dijawab / sedang meninjau soal';
  return `Kunci Jawaban Diterima: ${question.acceptedAnswers.join(' / ')}\n${picked}`;
}

export function buildReexplainPrompt({
  question,
  passage,
  userAnswer,
}: ReexplainPromptInput): string {
  const sections: string[] = [
    'Bertindaklah sebagai kakak mentor UTBK-SNBT sebaya yang ramah, suportif, dan jago menyederhanakan konsep rumit seperti teman belajar.',
    `Subtes: ${question.subtest}${question.topic ? ` · Topik: ${question.topic}` : ''}`,
  ];

  if (passage) {
    sections.push(
      '',
      '=== TEKS BACAAN ===',
      passage.title ? `${passage.title}\n${passage.content}` : passage.content,
    );
  }

  sections.push(
    '',
    '=== PERTANYAAN ===',
    question.prompt,
    '',
    '=== DATA JAWABAN ===',
    formatCorrectAndUserAnswer(question, userAnswer),
    '',
    '=== PEMBAHASAN AWAL ===',
    question.explanation,
    '',
    '=== GAYA BAHASA & ATURAN PENJELASAN ULANG (WAJIB) ===',
    '1. Langsung buka dengan 1 kalimat inti jawaban yang jelas dan akrab (contoh: "Jawabannya B, karena..." atau "Hasil akhirnya 12, karena...").',
    '2. Pakai bahasa lisan yang rapi, aktif, dan mudah dicerna (seperti "Perhatikan bagian...", "Coba kita cek...", "Hati-hati, opsi D ini jebakan karena...") — hindari kalimat pasif kaku ala buku teks.',
    '3. Pecah langkah hitungan atau penalaran menjadi poin bernomor pendek (1, 2, 3...) dengan paragraf ringkas agar nyaman dibaca di layar HP kecil (360px), tanpa lompat langkah.',
    '4. Jika jawaban pengguna keliru, tunjukkan dengan ramah letak pengecohnya lalu beri 1 tips singkat agar tidak terjebak pola serupa.',
    '5. Gunakan rumus LaTeX `$...$` untuk inline dan `$$...$$` di baris sendiri untuk blok rumus secara rapi (jangan pakai backtick Markdown untuk kata biasa).',
  );

  return sections.join('\n');
}

export async function requestReexplainViaGemini({
  prompt,
  apiKey,
  modelId,
  signal,
}: ReexplainRequestParams): Promise<ReexplainOutcome> {
  const key = apiKey.trim();
  if (!key) {
    return {
      ok: false,
      code: 'NO_API_KEY',
      message: 'API Key Gemini belum diatur — gunakan Salin Prompt (Gratis).',
    };
  }
  if (signal?.aborted) {
    return { ok: false, code: 'ABORTED', message: 'Permintaan dibatalkan.' };
  }

  const cleanModel = modelId.trim().replace(/^models\//i, '') || 'gemini-4-hydrogen';
  const controller = new AbortController();
  let timedOut = false;
  const timerId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REEXPLAIN_TIMEOUT_MS);
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort, { once: true });

  try {
    const res = await fetch(
      `${GEMINI_API_BASE}/${encodeURIComponent(cleanModel)}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.4 },
        }),
        signal: controller.signal,
      },
    );
    const rawBody = await res.text();
    if (!res.ok) {
      const mapped = mapGeminiHttpError(res.status, rawBody, 'text');
      return { ok: false, code: mapped.code, message: mapped.message };
    }
    const data = JSON.parse(rawBody) as {
      candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
    };
    const text = (data.candidates?.[0]?.content?.parts ?? [])
      .filter((part) => !part.thought && typeof part.text === 'string')
      .map((part) => part.text ?? '')
      .join('')
      .trim();
    if (!text) {
      return { ok: false, code: 'API_ERROR', message: 'Gemini mengembalikan respons kosong.' };
    }
    return { ok: true, text };
  } catch {
    if (signal?.aborted) {
      return { ok: false, code: 'ABORTED', message: 'Permintaan dibatalkan.' };
    }
    return {
      ok: false,
      code: timedOut ? 'TIMEOUT' : 'NETWORK_ERROR',
      message: timedOut
        ? 'Waktu tunggu Gemini habis — kamu bisa pakai Salin Prompt (Gratis).'
        : 'Tidak dapat terhubung ke Gemini (offline) — gunakan Salin Prompt (Gratis).',
    };
  } finally {
    clearTimeout(timerId);
    signal?.removeEventListener('abort', onAbort);
  }
}
