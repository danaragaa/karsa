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
    label: 'Belum Paham Konsep',
    shortLabel: 'Konsep',
    tip: 'Buka lagi materi dasarnya sebentar, lalu coba soal serupa yang baru.',
    icon: BookOpen,
  },
  {
    id: 'teliti',
    label: 'Kurang Teliti',
    shortLabel: 'Teliti',
    tip: 'Biasakan cek lagi tanda minus, angka, dan apa yang sebenarnya ditanyakan.',
    icon: Eye,
  },
  {
    id: 'waktu',
    label: 'Kepepet Waktu',
    shortLabel: 'Waktu',
    tip: 'Jangan terpaku di satu soal panjang—tandai Ragu-ragu lalu amankan soal mudah dulu.',
    icon: Clock,
  },
  {
    id: 'jebakan',
    label: 'Kena Jebakan',
    shortLabel: 'Jebakan',
    tip: 'Pakai tombol coret opsi untuk menyingkirkan pilihan yang mirip tapi mengecoh.',
    icon: AlertTriangle,
  },
];

export const MISTAKE_REASON_META: Record<MistakeReason, MistakeReasonMeta> = {
  konsep: MISTAKE_REASON_LIST[0],
  teliti: MISTAKE_REASON_LIST[1],
  waktu: MISTAKE_REASON_LIST[2],
  jebakan: MISTAKE_REASON_LIST[3],
};
