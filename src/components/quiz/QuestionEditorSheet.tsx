import { useState } from 'react';
import { Eye, Pencil, Save, Trash2 } from 'lucide-react';
import type { ComplexTableQuestion, Passage, Question, SingleChoiceQuestion } from '../../types/snbt';
import {
  deleteQuestionFromPackage,
  updateQuestionInPackage,
} from '../../utils/package-question-ops';
import { BottomSheet } from '../clay/BottomSheet';
import { MathText } from '../math/MathText';
import {
  ComplexTableEditorFields,
  ShortAnswerEditorFields,
  SingleChoiceEditorFields,
} from './QuestionEditorFields';

interface QuestionEditorSheetProps {
  packageId: string;
  question: Question;
  passage: Passage | null;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
  onDeleted: () => void | Promise<void>;
}

export function QuestionEditorSheet({
  packageId,
  question,
  passage,
  onClose,
  onSaved,
  onDeleted,
}: QuestionEditorSheetProps) {
  const [prompt, setPrompt] = useState(question.prompt);
  const [explanation, setExplanation] = useState(question.explanation);
  const [passageText, setPassageText] = useState(passage?.content ?? '');
  const [options, setOptions] = useState<SingleChoiceQuestion['options']>(
    question.type === 'single_choice' ? question.options.map((o) => ({ ...o })) : [],
  );
  const [correctKey, setCorrectKey] = useState<SingleChoiceQuestion['correctKey']>(
    question.type === 'single_choice' ? question.correctKey : 'A',
  );
  const [rows, setRows] = useState<ComplexTableQuestion['rows']>(
    question.type === 'complex_table' ? question.rows.map((r) => ({ ...r })) : [],
  );
  const [shortAnswers, setShortAnswers] = useState(
    question.type === 'short_answer' ? question.acceptedAnswers.join(' | ') : '',
  );
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSave = async () => {
    setErrorMsg(null);
    if (!prompt.trim() || !explanation.trim()) {
      setErrorMsg('Pertanyaan dan pembahasan tidak boleh kosong.');
      return;
    }

    let updatedQuestion: Question;
    if (question.type === 'single_choice') {
      if (options.some((o) => !o.text.trim())) {
        setErrorMsg('Semua teks opsi jawaban wajib diisi.');
        return;
      }
      updatedQuestion = { ...question, prompt: prompt.trim(), explanation: explanation.trim(), options, correctKey };
    } else if (question.type === 'complex_table') {
      if (rows.some((r) => !r.statement.trim())) {
        setErrorMsg('Semua pernyataan tabel wajib diisi.');
        return;
      }
      updatedQuestion = { ...question, prompt: prompt.trim(), explanation: explanation.trim(), rows };
    } else {
      const parsed = shortAnswers.split(/[|\n]+/).map((s) => s.trim()).filter(Boolean);
      if (parsed.length === 0) {
        setErrorMsg('Minimal 1 jawaban benar wajib diisi.');
        return;
      }
      updatedQuestion = { ...question, prompt: prompt.trim(), explanation: explanation.trim(), acceptedAnswers: parsed };
    }

    const updatedPassage = passage ? { ...passage, content: passageText.trim() } : null;
    setBusy(true);
    const res = await updateQuestionInPackage(packageId, updatedQuestion, updatedPassage);
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    await onSaved();
    onClose();
  };

  const handleDelete = async () => {
    setErrorMsg(null);
    setBusy(true);
    const res = await deleteQuestionFromPackage(packageId, question.id);
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.error);
      setConfirmDelete(false);
      return;
    }
    await onDeleted();
    onClose();
  };

  return (
    <BottomSheet
      ariaLabel="Edit Soal"
      title="Edit Soal"
      subtitle={`${question.subtest} · perubahan tersinkron otomatis ke cloud bila aktif`}
      desktopSize="lg"
      closeDisabled={busy}
      onClose={onClose}
    >
      <div className="clay-inset p-1 rounded-2xl grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => setMode('edit')}
          className={`min-h-11 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
            mode === 'edit' ? 'clay-btn text-(--accent-primary)' : 'text-(--text-muted)'
          }`}
        >
          <Pencil size={14} /> Edit
        </button>
        <button
          type="button"
          onClick={() => setMode('preview')}
          className={`min-h-11 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
            mode === 'preview' ? 'clay-btn text-(--accent-primary)' : 'text-(--text-muted)'
          }`}
        >
          <Eye size={14} /> Pratinjau
        </button>
      </div>

      {mode === 'preview' ? (
        <div className="space-y-3">
          {passage && (
            <div className="reading-surface p-3.5 rounded-2xl space-y-1.5">
              <span className="text-[11px] font-bold text-(--text-muted)">Bacaan</span>
              <MathText text={passageText} className="text-(--text-primary)" />
            </div>
          )}
          <div className="reading-surface p-3.5 rounded-2xl space-y-1.5">
            <span className="text-[11px] font-bold text-(--text-muted)">Pertanyaan</span>
            <MathText text={prompt} className="text-(--text-primary)" />
          </div>
          <div className="reading-surface p-3.5 rounded-2xl space-y-1.5">
            <span className="text-[11px] font-bold text-(--text-muted)">Pembahasan</span>
            <MathText text={explanation} spaced className="text-(--text-primary)" />
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          {passage && (
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-(--text-muted)">Teks Bacaan</span>
              <textarea rows={4} value={passageText} onChange={(e) => setPassageText(e.target.value)}
                className="allow-select clay-inset w-full p-3 text-sm leading-relaxed text-(--text-primary) focus:outline-none" />
            </label>
          )}
          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-(--text-muted)">Pertanyaan</span>
            <textarea rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)}
              className="allow-select clay-inset w-full p-3 text-sm leading-relaxed text-(--text-primary) focus:outline-none" />
          </label>
          {question.type === 'single_choice' && (
            <SingleChoiceEditorFields
              options={options} correctKey={correctKey}
              onCorrectKeyChange={setCorrectKey}
              onOptionTextChange={(key, text) =>
                setOptions((prev) => prev.map((o) => (o.key === key ? { ...o, text } : o)))
              }
            />
          )}
          {question.type === 'complex_table' && (
            <ComplexTableEditorFields
              columns={question.columns} rows={rows}
              onRowChange={(rowId, patch) =>
                setRows((prev) => prev.map((r) => (r.id === rowId ? { ...r, ...patch } : r)))
              }
            />
          )}
          {question.type === 'short_answer' && (
            <ShortAnswerEditorFields value={shortAnswers} onChange={setShortAnswers} />
          )}
          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-(--text-muted)">Pembahasan (LaTeX &amp; list 1. 2. 3.)</span>
            <textarea rows={5} value={explanation} onChange={(e) => setExplanation(e.target.value)}
              className="allow-select clay-inset w-full p-3 text-sm leading-relaxed text-(--text-primary) focus:outline-none" />
          </label>
        </div>
      )}

      {errorMsg && (
        <p className="rounded-2xl border border-(--fb-wrong-border) bg-(--fb-wrong-bg) px-3.5 py-2.5 text-xs text-(--fb-wrong-text) wrap-break-word">
          {errorMsg}
        </p>
      )}

      {confirmDelete ? (
        <div className="clay-inset rounded-2xl p-3 space-y-2">
          <p className="text-xs leading-relaxed text-(--text-primary)">
            Hapus soal ini permanen dari paket &amp; Ulasan? Aksi ini tidak bisa dibatalkan.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" disabled={busy} onClick={() => setConfirmDelete(false)}
              className="clay-btn min-h-11 rounded-xl text-xs font-bold text-(--text-primary)">
              Batal
            </button>
            <button type="button" disabled={busy} onClick={() => void handleDelete()}
              className="clay-btn min-h-11 rounded-xl text-xs font-bold text-(--fb-wrong-text)">
              {busy ? 'Menghapus...' : 'Ya, Hapus Soal'}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2.5">
          <button type="button" disabled={busy} onClick={() => setConfirmDelete(true)}
            className="clay-btn min-h-11 min-w-11 px-4 rounded-2xl text-xs font-bold text-(--fb-wrong-text) inline-flex items-center justify-center gap-1.5">
            <Trash2 size={14} /> Hapus Soal
          </button>
          <button type="button" disabled={busy} onClick={() => void handleSave()}
            className="clay-accent flex-1 min-h-11 min-w-11 px-4 rounded-2xl text-sm font-bold text-white inline-flex items-center justify-center gap-2 disabled:opacity-60">
            <Save size={15} /> {busy ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      )}
    </BottomSheet>
  );
}
