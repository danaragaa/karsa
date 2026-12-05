import { Check, CheckCircle2, X, XCircle } from 'lucide-react';
import type { ComplexTableQuestion, UserAnswer } from '../../types/snbt';
import { MathText } from '../math/MathText';

interface ComplexTableProps {
  question: ComplexTableQuestion;
  answer: UserAnswer | null;
  isChecked: boolean;
  onChange: (answer: UserAnswer) => void;
}

const COLUMN_INDICES: readonly (0 | 1)[] = [0, 1];

export function ComplexTable({
  question,
  answer,
  isChecked,
  onChange,
}: ComplexTableProps) {
  const selections =
    answer?.type === 'complex_table' ? answer.selections : {};

  function handleSelect(rowId: string, colIndex: 0 | 1) {
    onChange({
      type: 'complex_table',
      selections: {
        ...selections,
        [rowId]: colIndex,
      },
    });
  }

  return (
    <div className="reading-surface overflow-hidden">
      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-[#EEF2FC] border-b border-[#7B84A6]/20 text-xs font-semibold text-[#1D2042]">
              <th className="p-3.5">Pernyataan</th>
              <th className="p-2.5 text-center w-20">{question.columns[0]}</th>
              <th className="p-2.5 text-center w-20">{question.columns[1]}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#7B84A6]/15">
            {question.rows.map((row, rowIdx) => {
              const picked = selections[row.id];
              const isRowCorrect = picked === row.correctColumnIndex;

              return (
                <tr key={row.id}>
                  <td className="p-3.5 align-top">
                    <MathText
                      text={row.statement}
                      inline
                      className="text-[15px] leading-relaxed text-[#1D2042]"
                    />
                    {isChecked && (
                      <div
                        className={`mt-1.5 inline-flex items-center gap-1 text-xs font-medium ${
                          isRowCorrect ? 'text-[#16A34A]' : 'text-[#DC2626]'
                        }`}
                      >
                        {isRowCorrect ? (
                          <>
                            <CheckCircle2 size={14} strokeWidth={1.75} />
                            Tepat
                          </>
                        ) : (
                          <>
                            <XCircle size={14} strokeWidth={1.75} />
                            Seharusnya: {question.columns[row.correctColumnIndex]}
                          </>
                        )}
                      </div>
                    )}
                  </td>
                  {COLUMN_INDICES.map((colIdx) => {
                    const isPicked = picked === colIdx;
                    const isRightCol = row.correctColumnIndex === colIdx;

                    let cellTone = 'clay-btn text-transparent';
                    let showCheck = false;
                    let showWrong = false;

                    if (isChecked) {
                      if (isRightCol) {
                        cellTone = 'clay-feedback-correct';
                        showCheck = true;
                      } else if (isPicked) {
                        cellTone = 'clay-feedback-wrong';
                        showWrong = true;
                      } else {
                        cellTone = 'clay-inset opacity-45';
                      }
                    } else if (isPicked) {
                      cellTone = 'clay-accent text-white';
                      showCheck = true;
                    }

                    return (
                      <td key={colIdx} className="p-2.5 text-center align-middle">
                        <button
                          type="button"
                          disabled={isChecked}
                          aria-pressed={isPicked}
                          aria-label={`${question.columns[colIdx]} untuk pernyataan ${rowIdx + 1}`}
                          onClick={() => handleSelect(row.id, colIdx)}
                          className={`w-9 h-9 rounded-xl inline-flex items-center justify-center ${cellTone}`}
                        >
                          {showCheck && <Check size={16} strokeWidth={2.25} />}
                          {showWrong && <X size={16} strokeWidth={2.25} />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
