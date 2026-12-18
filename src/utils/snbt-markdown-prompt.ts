import { SYLLABUS_TOPICS } from '../data/syllabus/index.ts';
import type { SubtestCode } from '../types/snbt';
import type { GeneratorConfig } from './snbt-blueprint.ts';
import { allocateSubtestSections } from './snbt-format-rules.ts';
import { DIFFICULTY_GUIDE, STYLE_REFERENCE_MAX_CHARS } from './snbt-subtest-rules.ts';

function buildCompactSourceLine(config: GeneratorConfig): string {
  if (config.sourceType === 'topic') {
    const topic = SYLLABUS_TOPICS.find((item) => item.id === config.topicId) ?? SYLLABUS_TOPICS[0];
    const extra = config.customNotes.trim() ? ` | Catatan: ${config.customNotes.trim()}` : '';
    return `Materi: Topik "${topic.title}" (${topic.subtest}) — fokus 100% pada konsep: ${topic.keyFormulas.slice(0, 3).join('; ')}.${extra}`;
  }
  if (config.sourceType === 'youtube_url') {
    const notes = config.customNotes.trim() ? ` | Ringkasan: ${config.customNotes.trim().slice(0, 350)}` : '';
    return `Materi Video: ${config.youtubeUrl.trim() || 'Materi inti subtes target'}${notes}`;
  }
  if (config.sourceType === 'file') {
    const notes = config.customNotes.trim() ? ` | Fokus: ${config.customNotes.trim()}` : '';
    return `Materi: Baca lampiran "${config.fileName?.trim() || 'dokumen/foto'}" secara teliti.${notes}`;
  }
  const text = config.sourceText.trim();
  return text ? `Materi:\n${text.slice(0, 700)}` : 'Materi: Soal autentik sesuai subtes target.';
}

export function buildSnbtMarkdownPrompt(config: GeneratorConfig): string {
  const activeSubtests: SubtestCode[] = config.subtests.length > 0 ? config.subtests : ['PK'];
  const count = Math.max(1, Math.trunc(config.questionCount));
  const allocations = allocateSubtestSections(activeSubtests, count);
  const allocText = allocations.map((a) => `${a.code}: ${a.questionCount}`).join(', ');
  const diff = DIFFICULTY_GUIDE[config.difficulty];
  const needsReading = allocations.some((a) => ['PPU', 'PBM', 'LIP', 'LBE', 'PM'].includes(a.code));
  const hasLip = allocations.some((a) => a.code === 'LIP');

  const formatHints = [
    '- Rumus pakai $...$ atau $$...$$ biasa (JANGAN diubah ke JSON).',
    needsReading ? '- Soal wacana wajib tulis teks utuh di === BACAAN B1 === dan tautkan "Bacaan: B1".' : '',
    hasLip ? '- Subtes LIP (sebelumnya LBI): teks ilmiah Saintek/Soshum berbasis penalaran bacaan, bukan hafalan rumus/tanggal (kisi-kisi rinci 2027 belum dirilis penuh).' : '',
    config.includeMixedTypes
      ? '- Variasikan tipe: PG (A-E), TABEL ("Kolom: Benar | Salah" + baris "- Pernyataan => Benar"), dan ISIAN ("Kunci: 12 | 12,0").'
      : '- Semua soal tipe Pilihan Ganda 5 opsi A-E (4 opsi A-D khusus Perbandingan Kuantitas P vs Q).',
    count > 10 ? '- Catatan: Jika terlalu panjang, utamakan 10 soal pertama selesai utuh per balasan.' : '',
  ].filter(Boolean);

  const subBlock = config.subBlockFocus?.trim() ? `\nFokus: ${config.subBlockFocus.trim()}.` : '';
  const styleRef = config.styleReference?.trim().slice(0, STYLE_REFERENCE_MAX_CHARS) ?? '';
  const styleLine = styleRef ? `\nAcuan gaya (jangan salin angka/cerita):\n${styleRef.slice(0, 600)}` : '';
  const firstCode = allocations[0]?.code ?? 'PK';

  return [
    `Buat tepat ${count} soal latihan UTBK-SNBT 2027 (acuan SNPMB 2027: 160 soal, 195 menit; target ${allocText}) level ${diff.label}.${subBlock}`,
    buildCompactSourceLine(config) + styleLine,
    '',
    'Keluarkan HANYA format teks terstruktur berikut (tanpa JSON, tanpa teks pembuka):',
    '```text',
    '=== PAKET ===',
    `Judul: Latihan ${allocations.map((a) => a.code).join('+')}`,
    `Subtes: ${firstCode}`,
    ...(needsReading ? ['', '=== BACAAN B1 ===', 'Tulis teks wacana lengkap 1-3 paragraf di sini...'] : []),
    '',
    `=== SOAL 1 | ${firstCode} ===`,
    ...(needsReading ? ['Bacaan: B1'] : []),
    'Tanya: Pertanyaan lengkap dan jelas...',
    'A. Opsi A (panjang opsi A-E setara)',
    'B. Opsi B',
    'C. Opsi C',
    'D. Opsi D',
    'E. Opsi E',
    'Kunci: B',
    'Bahas: Jawabannya B, karena...\n\n1. Langkah singkat...\n\nHati-hati jebakan...',
    '```',
    '',
    'Aturan singkat:',
    ...formatHints,
  ].join('\n');
}
