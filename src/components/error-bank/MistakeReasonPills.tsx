import type { MistakeReason } from '../../types/snbt';
import { MISTAKE_REASON_LIST } from './mistake-reasons';

interface MistakeReasonPillsProps {
  value?: MistakeReason;
  onChange: (next: MistakeReason | undefined) => void;
}

export function MistakeReasonPills({ value, onChange }: MistakeReasonPillsProps) {
  return (
    <div
      className="flex flex-wrap items-center gap-1.5 py-0.5"
      role="group"
      aria-label="Tag penyebab salah"
    >
      {MISTAKE_REASON_LIST.map(({ id, label, icon: Icon }) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(active ? undefined : id)}
            className={`min-h-[34px] px-2.5 py-1.5 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1.5 transition-transform active:scale-97 ${
              active ? 'clay-option-selected text-[#1D2042]' : 'clay-pill text-[#7B84A6]'
            }`}
          >
            <Icon
              size={12}
              strokeWidth={2}
              className={active ? 'text-[#5D6BFF] shrink-0' : 'shrink-0'}
            />
            {label}
          </button>
        );
      })}
    </div>
  );
}
