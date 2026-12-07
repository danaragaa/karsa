import { AlertTriangle, BookOpen, Clock, Eye } from 'lucide-react';
import type { MistakeReason } from '../../types/snbt';

export interface MistakeReasonMeta {
  id: MistakeReason;
  label: string;
  shortLabel: string;
  tip: string;
  icon: typeof BookOpen;
}

export const MISTAKE_REASON_LIST: readonly MistakeReasonMeta[] = [
  {
    id: 'konsep',
    label: 'Salah Konsep',
    shortLabel: 'Konsep',
    tip: 'Tinjau ulang materi inti lalu uji transfer dengan soal baru.',
    icon: BookOpen,
  },
  {
    id: 'teliti',
    label: 'Kurang Teliti',
    shortLabel: 'Teliti',
    tip: 'Biasakan cek ulang tanda minus, satuan, dan pertanyaan akhir.',
    icon: Eye,
  },
  {
    id: 'waktu',
    label: 'Kehabisan Waktu',
    shortLabel: 'Waktu',
    tip: 'Latih strategi skip soal panjang dan kunci bacaan lebih cepat.',
    icon: Clock,
  },
  {
    id: 'jebakan',
    label: 'Terjebak Pengecoh',
    shortLabel: 'Jebakan',
    tip: 'Gunakan fitur coret opsi (eliminasi) untuk menyaring pengecoh.',
    icon: AlertTriangle,
  },
];

export const MISTAKE_REASON_META: Record<MistakeReason, MistakeReasonMeta> = {
  konsep: MISTAKE_REASON_LIST[0],
  teliti: MISTAKE_REASON_LIST[1],
  waktu: MISTAKE_REASON_LIST[2],
  jebakan: MISTAKE_REASON_LIST[3],
};
