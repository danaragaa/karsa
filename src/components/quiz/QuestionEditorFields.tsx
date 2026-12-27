import type {
  ComplexTableQuestion,
  SingleChoiceQuestion,
} from '../../types/snbt';

interface SingleChoiceEditorProps {
  options: SingleChoiceQuestion['options'];
  correctKey: SingleChoiceQuestion['correctKey'];
  onOptionTextChange: (key: SingleChoiceQuestion['correctKey'], text: string) => void;
  onCorrectKeyChange: (key: SingleChoiceQuestion['correctKey']) => void;
}

export function SingleChoiceEditorFields({
  options,
  correctKey,
  onOptionTextChange,
  onCorrectKeyChange,
}: SingleChoiceEditorProps) {
  return (
    <div className="space-y-2.5">
      <div className="space-y-1.5">
        <span className="text-xs font-bold text-(--text-muted)">Kunci Jawaban</span>
        <div className="flex flex-wrap gap-2">
          {options.map((opt) => {
            const active = correctKey === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                aria-pressed={active}
                onClick={() => onCorrectKeyChange(opt.key)}
                className={`min-h-11 min-w-11 px-3 rounded-xl text-xs font-bold ${
                  active ? 'clay-pill-accent text-white' : 'clay-btn text-(--text-primary)'
                }`}
              >
                {opt.key}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-xs font-bold text-(--text-muted)">Teks Opsi</span>
        {options.map((opt) => (
          <label key={opt.key} className="flex items-start gap-2">
            <span className="clay-inset min-h-11 min-w-11 rounded-xl flex items-center justify-center text-xs font-bold text-(--text-primary) shrink-0">
              {opt.key}
            </span>
            <input
              type="text"
              value={opt.text}
              onChange={(e) => onOptionTextChange(opt.key, e.target.value)}
              className="allow-select clay-inset flex-1 min-w-0 min-h-11 px-3 text-sm text-(--text-primary) focus:outline-none"
            />
          </label>
        ))}
      </div>
    </div>
  );
}

interface ComplexTableEditorProps {
  columns: [string, string];
  rows: ComplexTableQuestion['rows'];
  onRowChange: (rowId: string, patch: Partial<ComplexTableQuestion['rows'][number]>) => void;
}

export function ComplexTableEditorFields({
  columns,
  rows,
  onRowChange,
}: ComplexTableEditorProps) {
  return (
    <div className="space-y-2.5">
      <span className="text-xs font-bold text-(--text-muted)">Pernyataan &amp; Kunci</span>
      {rows.map((row) => (
        <div key={row.id} className="reading-surface p-3 rounded-2xl space-y-2">
          <input
            type="text"
            value={row.statement}
            onChange={(e) => onRowChange(row.id, { statement: e.target.value })}
            className="allow-select clay-inset w-full min-h-11 px-3 text-sm text-(--text-primary) focus:outline-none"
          />
          <div className="grid grid-cols-2 gap-2">
            {([0, 1] as const).map((colIdx) => {
              const active = row.correctColumnIndex === colIdx;
              return (
                <button
                  key={colIdx}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onRowChange(row.id, { correctColumnIndex: colIdx })}
                  className={`min-h-11 rounded-xl text-xs font-bold px-2 ${
                    active ? 'clay-pill-accent text-white' : 'clay-btn text-(--text-primary)'
                  }`}
                >
                  {columns[colIdx]}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

interface ShortAnswerEditorProps {
  value: string;
  onChange: (next: string) => void;
}

export function ShortAnswerEditorFields({ value, onChange }: ShortAnswerEditorProps) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-bold text-(--text-muted)">
        Jawaban Diterima (pisahkan dengan baris baru atau <code>|</code>)
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="contoh: 12 | 12,0"
        className="allow-select clay-inset w-full min-h-11 px-3 text-sm text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none"
      />
    </label>
  );
}
