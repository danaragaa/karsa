import { isValidLocalDateString, shiftDateString } from '../utils/atomic-habits-store.ts';

export const DEFAULT_STUDY_START_DATE = '2026-12-23';
export const UTBK_2027_START_DATE = '2027-04-20';

export interface ScheduleBlock {
  id: string;
  label: string;
  rank: number;
  offsetStartDays: number;
  offsetEndDays: number;
  phaseLabel: string;
  targetNote?: string;
}

export interface SnpmbMilestone {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  dateLabel: string;
  note: string;
}

export const SCHEDULE_BLOCKS: readonly ScheduleBlock[] = [
  { id: 'w1', label: 'Minggu 1', rank: 1, offsetStartDays: 0, offsetEndDays: 6, phaseLabel: 'Fondasi' },
  { id: 'w2', label: 'Minggu 2', rank: 2, offsetStartDays: 7, offsetEndDays: 13, phaseLabel: 'Fondasi + Utama' },
  { id: 'w3', label: 'Minggu 3', rank: 3, offsetStartDays: 14, offsetEndDays: 20, phaseLabel: 'Materi Utama' },
  { id: 'w4', label: 'Minggu 4', rank: 4, offsetStartDays: 21, offsetEndDays: 27, phaseLabel: 'Materi Utama' },
  { id: 'w5', label: 'Minggu 5', rank: 5, offsetStartDays: 28, offsetEndDays: 34, phaseLabel: 'Materi Utama' },
  { id: 'w6', label: 'Minggu 6', rank: 6, offsetStartDays: 35, offsetEndDays: 41, phaseLabel: 'Materi Utama' },
  { id: 'w7', label: 'Minggu 7', rank: 7, offsetStartDays: 42, offsetEndDays: 48, phaseLabel: 'Materi Utama' },
  {
    id: 'w8',
    label: 'Minggu 8',
    rank: 8,
    offsetStartDays: 49,
    offsetEndDays: 55,
    phaseLabel: 'Penuntasan Materi',
    targetNote: 'Target 100% Materi & Video Selesai',
  },
  { id: 'w9-10', label: 'Minggu 9–10', rank: 9, offsetStartDays: 56, offsetEndDays: 69, phaseLabel: 'Drilling & TO 1' },
  { id: 'w11-12', label: 'Minggu 11–12', rank: 10, offsetStartDays: 70, offsetEndDays: 83, phaseLabel: 'Drilling & TO 2' },
  { id: 'w13-14', label: 'Minggu 13–14', rank: 11, offsetStartDays: 84, offsetEndDays: 97, phaseLabel: 'Timed & TO 3–4' },
  { id: 'w15-h', label: 'Minggu 15–H', rank: 12, offsetStartDays: 98, offsetEndDays: 118, phaseLabel: 'Finalisasi Menuju UTBK' },
];

export const SNPMB_2027_MILESTONES: readonly SnpmbMilestone[] = [
  {
    id: 'ms-akun-snpmb',
    title: 'Registrasi Akun SNPMB Siswa',
    startDate: '2027-01-13',
    endDate: '2027-04-05',
    dateLabel: '13 Jan – 5 Apr 2027',
    note: 'Tutup 15.00 WIB; lulusan gap year wajib membuat akun baru.',
  },
  {
    id: 'ms-daftar-utbk',
    title: 'Pendaftaran UTBK-SNBT',
    startDate: '2027-03-29',
    endDate: '2027-04-05',
    dateLabel: '29 Mar – 5 Apr 2027',
    note: 'Pilih pusat UTBK dan finalisasi prodi pilihan.',
  },
  {
    id: 'ms-bayar-utbk',
    title: 'Pembayaran Biaya UTBK',
    startDate: '2027-03-29',
    endDate: '2027-04-06',
    dateLabel: '29 Mar – 6 Apr 2027',
    note: 'Selesaikan pembayaran sebelum batas waktu bank.',
  },
  {
    id: 'ms-kartu-peserta',
    title: 'Unduh Kartu Peserta UTBK-SNBT',
    startDate: '2027-04-11',
    endDate: '2027-04-14',
    dateLabel: '11 – 14 Apr 2027',
    note: 'Cetak kartu dan cek lokasi serta sesi ujian.',
  },
  {
    id: 'ms-pelaksanaan-utbk',
    title: 'Pelaksanaan UTBK-SNBT 2027',
    startDate: '2027-04-20',
    endDate: '2027-04-29',
    dateLabel: '20 – 29 Apr 2027',
    note: '1 gelombang, berlangsung selama 10 hari.',
  },
  {
    id: 'ms-sanggah-utbk',
    title: 'Sanggah Keikutsertaan UTBK',
    startDate: '2027-05-07',
    endDate: '2027-05-11',
    dateLabel: '7 – 11 Mei 2027',
    note: 'Bila terdapat kendala administratif saat pelaksanaan.',
  },
  {
    id: 'ms-pengumuman-snbt',
    title: 'Pengumuman Hasil SNBT',
    startDate: '2027-06-01',
    endDate: '2027-06-01',
    dateLabel: '1 Jun 2027',
    note: 'Unduh sertifikat UTBK dibuka 1 Jun – 23 Jul 2027.',
  },
];

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];

function parseUtcDay(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function diffDays(fromDateStr: string, toDateStr: string): number {
  return Math.round((parseUtcDay(toDateStr) - parseUtcDay(fromDateStr)) / 86_400_000);
}

export function formatShortDateRange(startDate: string, endDate: string): string {
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ey, em, ed] = endDate.split('-').map(Number);
  if (sy === ey && sm === em) return `${sd}–${ed} ${SHORT_MONTHS[em - 1]} ${ey}`;
  if (sy === ey) return `${sd} ${SHORT_MONTHS[sm - 1]}–${ed} ${SHORT_MONTHS[em - 1]} ${ey}`;
  return `${sd} ${SHORT_MONTHS[sm - 1]} ${sy}–${ed} ${SHORT_MONTHS[em - 1]} ${ey}`;
}

export function getBlockDateRange(block: ScheduleBlock, startDate: string = DEFAULT_STUDY_START_DATE) {
  const safeStart = isValidLocalDateString(startDate) ? startDate : DEFAULT_STUDY_START_DATE;
  const start = shiftDateString(safeStart, block.offsetStartDays);
  const end = shiftDateString(safeStart, block.offsetEndDays);
  return { start, end, label: formatShortDateRange(start, end) };
}

export function getBlockRank(blockId: string): number {
  return SCHEDULE_BLOCKS.find((b) => b.id === blockId)?.rank ?? 99;
}

export function getActiveScheduleBlock(
  todayStr: string,
  startDate: string = DEFAULT_STUDY_START_DATE,
): ScheduleBlock {
  const safeStart = isValidLocalDateString(startDate) ? startDate : DEFAULT_STUDY_START_DATE;
  const elapsed = diffDays(safeStart, todayStr);
  if (elapsed < 0) return SCHEDULE_BLOCKS[0];
  for (const block of SCHEDULE_BLOCKS) {
    if (elapsed >= block.offsetStartDays && elapsed <= block.offsetEndDays) return block;
  }
  return SCHEDULE_BLOCKS[SCHEDULE_BLOCKS.length - 1];
}

export function getDaysUntilUtbk(todayStr: string): number {
  return diffDays(todayStr, UTBK_2027_START_DATE);
}

export function getMilestoneBlockId(
  milestone: SnpmbMilestone,
  startDate: string = DEFAULT_STUDY_START_DATE,
): string | null {
  for (const block of SCHEDULE_BLOCKS) {
    const { start, end } = getBlockDateRange(block, startDate);
    if (milestone.startDate >= start && milestone.startDate <= end) return block.id;
  }
  return null;
}

export function getHighlightedMilestones(
  todayStr: string,
  upcomingWindowDays = 14,
): Array<{ milestone: SnpmbMilestone; state: 'active' | 'upcoming'; daysLeft: number }> {
  const result: Array<{ milestone: SnpmbMilestone; state: 'active' | 'upcoming'; daysLeft: number }> = [];
  for (const ms of SNPMB_2027_MILESTONES) {
    if (todayStr >= ms.startDate && todayStr <= ms.endDate) {
      result.push({ milestone: ms, state: 'active', daysLeft: diffDays(todayStr, ms.endDate) });
    } else {
      const daysUntilStart = diffDays(todayStr, ms.startDate);
      if (daysUntilStart > 0 && daysUntilStart <= upcomingWindowDays) {
        result.push({ milestone: ms, state: 'upcoming', daysLeft: daysUntilStart });
      }
    }
  }
  return result;
}
