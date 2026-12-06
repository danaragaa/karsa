import { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles, X } from 'lucide-react';
import { STYLE_REFERENCE_MAX_CHARS } from '../../utils/snbt-blueprint';

interface StyleReferenceAccordionProps {
  value: string;
  onChange: (next: string) => void;
}

export function StyleReferenceAccordion({
  value,
  onChange,
}: StyleReferenceAccordionProps) {
  const [open, setOpen] = useState(false);
  const hasValue = value.trim().length > 0;

  return (
    <div className="clay-inset p-3 rounded-2xl flex flex-col gap-2.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-2 text-left"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles size={14} className="text-[#5D6BFF] shrink-0" />
          <span className="text-xs font-semibold text-[#1D2042] truncate">
            Acuan Gaya Soal Asli / FR (Opsional)
          </span>
          {hasValue && (
            <span className="bg-[#EEF1FF] text-[#5D6BFF] px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0">
              Aktif
            </span>
          )}
        </div>
        {open ? (
          <ChevronUp size={15} className="text-[#7B84A6] shrink-0" />
        ) : (
          <ChevronDown size={15} className="text-[#7B84A6] shrink-0" />
        )}
      </button>

      {open && (
        <div className="flex flex-col gap-2">
          <p className="text-[11px] leading-relaxed text-[#7B84A6]">
            Tempel 1–2 contoh soal UTBK asli/FR agar AI meniru kedalaman logika &amp; gaya pengecohnya tanpa menyalin angka atau skenario.
          </p>
          <textarea
            rows={4}
            maxLength={STYLE_REFERENCE_MAX_CHARS}
            value={value}
            onChange={(e) => onChange(e.target.value.slice(0, STYLE_REFERENCE_MAX_CHARS))}
            placeholder="Tempel contoh soal asli / FR di sini…"
            className="reading-surface p-3 rounded-xl text-xs text-[#1D2042] leading-relaxed focus:outline-none allow-select"
          />
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#7B84A6] tabular-nums">
            <span>
              {value.length}/{STYLE_REFERENCE_MAX_CHARS} karakter
            </span>
            {hasValue && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="text-[#DC2626] font-semibold inline-flex items-center gap-1"
              >
                <X size={12} />
                Bersihkan
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
