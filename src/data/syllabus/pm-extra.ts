import type { SyllabusTopic } from '../../types/study';

export const PM_EXTRA_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'pm-inti-pencacahan-penjadwalan',
    subtest: 'PM',
    tier: 'inti',
    title: 'Pencacahan Kontekstual, Penjadwalan & Pembulatan Kapasitas',
    summary:
      'Dalam konteks **pekerjaan dan sosial**, pencacahan dan pembagian tidak berhenti di angka desimal: jumlah kendaraan, ruangan, kemasan, atau petugas piket wajib berupa **bilangan bulat utuh**. Di tahap **Menafsirkan & Mengevaluasi**, sisa sekecil apa pun ($4{,}27$ unit) mengharuskan **pembulatan ke atas** ($5$ unit) agar semua orang atau barang tertampung.\n\nPada penjadwalan shift atau rute dari tabel, cek rentang waktu dalam **menit** yang sama serta syarat jeda/kapasitas maksimal per sesi.',
    keyFormulas: [
      '**Kapasitas & pembulatan ke atas:** $\\text{Unit minimal} = \\lceil \\frac{\\text{Total kebutuhan}}{\\text{Kapasitas per unit}} \\rceil$ (jika bersisa $\\ge 1$, tambah $1$ unit penuh)',
      '**Kapasitas produk penuh (pembulatan ke bawah):** $\\text{Kemasan penuh} = \\lfloor \\frac{\\text{Total bahan}}{\\text{Isi per kemasan}} \\rfloor$',
      '**Penjadwalan tabel:** ubah jam ke menit total, cek tumpang tindih, lalu hitung banyaknya kombinasi rute/jadwal sah dengan aturan perkalian atau KPK siklus',
    ],
    commonTraps: [
      'Membulatkan kebutuhan armada ke bilangan bulat **terdekat** ($4{,}27 \\to 4$), padahal itu meninggalkan sebagian penumpang tidak terangkut.',
      'Lupa menjumlahkan kelompok pendamping atau cadangan yang tertulis terpisah di kalimat soal sebelum membagi kapasitas.',
      'Tertukar kapan membulatkan ke atas (kebutuhan kendaraan/kotak agar cukup) vs ke bawah (jumlah produk penuh yang laku dijual).',
    ],
    workedExample: {
      prompt:
        'Data Simulasi (Konteks Sosial): Karya wisata sekolah diikuti $148$ siswa dan $12$ guru pendamping. Tabel sewa kendaraan mencantumkan kapasitas khusus penumpang:\n\n| Armada | Kapasitas | Tarif / Unit |\n| :--- | :---: | :--- |\n| Bus Sedang | $32$ orang | Rp1.800.000 |\n| Minibus | $15$ orang | Rp950.000 |\n\nPanitia wajib menyewa $3$ Bus Sedang dan sisa seluruh peserta diangkut memakai Minibus. Berapa biaya sewa totalnya? (A) Rp8.250.000, (B) Rp9.200.000, (C) Rp9.600.000, (D) Rp10.150.000, (E) Rp11.100.000.',
      steps: [
        'Inti jawaban: gabungkan siswa dan guru terlebih dahulu, kurangi kapasitas $3$ bus, lalu bulatkan kebutuhan minibus **ke atas**.',
        'Langkah 1 (**Merumuskan**): Total penumpang $= 148 + 12 = 160$ orang; kapasitas $3$ bus $= 3 \\times 32 = 96$ kursi; sisa $= 160 - 96 = 64$ orang.',
        'Langkah 2 (**Menggunakan**): Minibus dibutuhkan $= 64 \\div 15 = 4{,}26\\dots$ unit.',
        'Langkah 3 (**Menafsirkan & Mengevaluasi**): Empat minibus hanya memuat $60$ orang ($4$ orang tertinggal), sehingga wajib sewa $5$ Minibus. Biaya $= 3(1.800.000) + 5(950.000) = 5.400.000 + 4.750.000 = \\text{Rp}10.150.000$.',
      ],
      answer: '(D) Rp10.150.000.',
      trapNote:
        'Opsi (B) Rp9.200.000 adalah jebakan paling sering: pembulatan $4{,}26$ ke bawah menjadi $4$ minibus ($5.400.000 + 3.800.000$) yang membuat $4$ peserta tidak kebagian kursi.',
    },
  },
];
