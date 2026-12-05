import { useState, type ChangeEvent } from 'react';
import { AlertCircle, FileUp, X } from 'lucide-react';
import { upsertPackageSafely } from '../../db/database';
import type { QuestionPackage } from '../../types/snbt';
import {
  parseAndValidatePackageJson,
  type PackageValidationResult,
} from '../../utils/package-validator';

interface ImportPackageModalProps {
  existingPackageIds: string[];
  onImported: (pkg: QuestionPackage) => void;
  onClose: () => void;
}

export default function ImportPackageModal({
  existingPackageIds,
  onImported,
  onClose,
}: ImportPackageModalProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [validation, setValidation] = useState<PackageValidationResult | null>(null);
  const [saving, setSaving] = useState(false);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const text = await file.text();
    setValidation(parseAndValidatePackageJson(text));
  };

  const handleSave = async () => {
    if (!validation || !validation.ok || saving) return;
    setSaving(true);
    try {
      await upsertPackageSafely(validation.pkg);
      onImported(validation.pkg);
    } finally {
      setSaving(false);
    }
  };

  const willOverwrite =
    validation?.ok === true && existingPackageIds.includes(validation.pkg.id);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Impor paket JSON"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#1D2042]/45 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="clay-card w-full max-w-md p-5 flex flex-col gap-4 max-h-[85dvh] overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#1D2042]">
            Impor Paket JSON
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal impor"
            className="clay-btn w-9 h-9 rounded-xl flex items-center justify-center text-[#1D2042]"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <label className="clay-inset p-4 rounded-2xl flex flex-col items-center gap-2 cursor-pointer text-center">
          <FileUp size={20} strokeWidth={1.75} className="text-[#5D6BFF]" />
          <span className="text-sm font-semibold text-[#1D2042]">
            {fileName ?? 'Pilih file .json dari perangkat'}
          </span>
          <span className="text-xs text-[#7B84A6]">
            Format sesuai skema QuestionPackage SNBT
          </span>
          <input
            type="file"
            accept=".json,application/json"
            onChange={(e) => void handleFileChange(e)}
            className="sr-only"
          />
        </label>

        {validation && !validation.ok && (
          <div className="clay-feedback-wrong rounded-2xl p-4 flex flex-col gap-2">
            <p className="inline-flex items-center gap-2 text-xs font-semibold">
              <AlertCircle size={16} strokeWidth={1.75} />
              Validasi gagal ({validation.errors.length} masalah)
            </p>
            <ul className="max-h-44 overflow-y-auto flex flex-col gap-1 text-xs">
              {validation.errors.slice(0, 10).map((err, idx) => (
                <li key={`${err.path}-${idx}`} className="leading-relaxed">
                  <span className="font-mono font-semibold">{err.path}</span>:{' '}
                  {err.message}
                </li>
              ))}
            </ul>
          </div>
        )}

        {validation && validation.ok && (
          <div className="flex flex-col gap-3">
            <div className="reading-surface p-4 flex flex-col gap-1">
              <p className="text-sm font-semibold text-[#1D2042]">
                {validation.pkg.title}
              </p>
              <p className="text-xs text-[#7B84A6] tabular-nums">
                ID: {validation.pkg.id} · v{validation.pkg.version}
              </p>
              <p className="mt-1 text-xs font-medium text-[#1D2042] tabular-nums">
                {validation.subtestCount} subtes · {validation.totalQuestions} soal
              </p>
            </div>

            {willOverwrite && (
              <p className="clay-feedback-doubt rounded-xl p-3 text-xs leading-relaxed">
                Paket dengan ID <span className="font-mono font-semibold">{validation.pkg.id}</span>{' '}
                sudah ada dan akan ditimpa. Entri Error Bank untuk soal yang dihapus akan dibersihkan.
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            className="clay-btn py-3 px-4 text-sm font-semibold text-[#1D2042]"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={!validation?.ok || saving}
            onClick={() => void handleSave()}
            className="clay-accent py-3 px-4 text-sm font-semibold text-white disabled:opacity-45 disabled:pointer-events-none"
          >
            {saving ? 'Menyimpan...' : 'Simpan Paket'}
          </button>
        </div>
      </div>
    </div>
  );
}
