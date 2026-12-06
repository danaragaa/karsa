import type { ReactNode } from 'react';
import type { TableAlign } from '../../utils/markdown-blocks';

interface MarkdownTableProps {
  header: string[];
  align: TableAlign[];
  rows: string[][];
  keyPrefix: string;
  renderCell: (text: string, keyPrefix: string) => ReactNode[];
}

const ALIGN_CLASS: Record<TableAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

export function MarkdownTable({
  header,
  align,
  rows,
  keyPrefix,
  renderCell,
}: MarkdownTableProps) {
  return (
    <div className="my-2.5 max-w-full overflow-x-auto no-scrollbar rounded-2xl border border-[var(--border-reading)]">
      <table className="w-full min-w-[240px] border-collapse text-[14px] leading-relaxed">
        <thead className="bg-[#EEF2FC]/80">
          <tr>
            {header.map((cell, cIdx) => (
              <th
                key={`${keyPrefix}-h-${cIdx}`}
                className={`px-3 py-2 font-semibold text-[#1D2042] border-b border-[var(--border-reading)] ${ALIGN_CLASS[align[cIdx] ?? 'left']}`}
              >
                {renderCell(cell, `${keyPrefix}-h-${cIdx}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rIdx) => (
            <tr
              key={`${keyPrefix}-r-${rIdx}`}
              className="border-b border-[var(--border-reading)] last:border-b-0"
            >
              {row.map((cell, cIdx) => (
                <td
                  key={`${keyPrefix}-c-${rIdx}-${cIdx}`}
                  className={`px-3 py-2 text-[#1D2042] align-top ${ALIGN_CLASS[align[cIdx] ?? 'left']}`}
                >
                  {renderCell(cell, `${keyPrefix}-c-${rIdx}-${cIdx}`)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
