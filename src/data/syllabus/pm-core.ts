import type { SyllabusTopic } from '../../types/study';

export const PM_CORE_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'pm-fondasi-rasio-persen',
    subtest: 'PM',
    tier: 'fondasi',
    title: 'Siklus Pemodelan: Rasio, Persentase & Sistem Persamaan Cerita',
    summary:
      'Bedakan **PM dari PK**: jika PK menguji hitung murni dan manipulasi simbol, **PM menilai pemodelan dan evaluasi solusi di dunia nyata** melalui siklus 3 tahap SNPMB — **Merumuskan** (*Formulating*), **Menggunakan** (*Employing*), lalu **Menafsirkan & Mengevaluasi** (*Interpreting & Evaluating*) — pada 4 konteks resmi: **pribadi, pekerjaan, sosial, dan ilmiah**.\n\nPada rasio, persentase diskon bertingkat, maupun SPLDV tabel paket, jangan berhenti saat angka $x$ ketemu: selalu cek satuan dan apakah hasil harus dibulatkan ke unit utuh.',
    keyFormulas: [
      '**Siklus 3 tahap PM:** (1) **Merumuskan** cerita/tabel ke model $\\to$ (2) **Menggunakan** hitung $\\to$ (3) **Menafsirkan & Mengevaluasi** (cek satuan, batas logis, pembulatan utuh)',
      '**Perubahan persen & diskon bertingkat:** $\\text{Akhir} = \\text{Awal} \\times (1 \\pm r)$; diskon $a\\%$ lalu $b\\%$ memakai faktor $(1 - a)(1 - b)$',
      '**Berbalik nilai & SPLDV tabel:** beban kerja $x_1 y_1 = x_2 y_2$; susun $2$ persamaan tarif/paket, eliminasi satu variabel, lalu uji kewajaran harga/unit',
    ],
    commonTraps: [
      'Menjumlahkan diskon bertingkat $20\\% + 30\\%$ menjadi $50\\%$; seharusnya bayar $0{,}8 \\times 0{,}7 = 0{,}56$ (diskon total $44\\%$).',
      'Berhenti di tahap *Menggunakan* lalu menjawab nilai pecahan (misal $7{,}5$ kotak), padahal konteks nyata menuntut pembulatan ke atas menjadi $8$ kotak utuh.',
      'Menghitung persentase untung atau rugi terhadap harga jual, padahal patokan standar adalah **harga beli**.',
    ],
    workedExample: {
      prompt:
        'Data Simulasi (Konteks Pekerjaan): Katering rapat menawarkan dua paket dengan harga per item konsisten (tanpa biaya paket):\n\n| Paket | Isi Menu | Harga |\n| :--- | :--- | :--- |\n| Hemat | $2$ porsi utama $+ 1$ kotak kue | Rp85.000 |\n| Lengkap | $3$ porsi utama $+ 2$ kotak kue | Rp135.000 |\n\nTiap kotak kue berisi $4$ potong. Jika panitia memesan satuan untuk kebutuhan $5$ porsi utama dan minimal $30$ potong kue, berapa biaya minimumnya? (A) Rp287.500, (B) Rp295.000, (C) Rp310.000, (D) Rp325.000, (E) Rp340.000.',
      steps: [
        'Inti jawaban: cari harga satuan lewat SPLDV dulu, lalu bulatkan kebutuhan kotak kue ke atas agar cukup $30$ potong.',
        'Langkah 1 (**Merumuskan**): Misalkan harga (dalam ribu) $p$ = porsi utama dan $k$ = kotak kue: $2p + k = 85$ dan $3p + 2k = 135$.',
        'Langkah 2 (**Menggunakan**): Kalikan persamaan pertama dengan $2$ ($4p + 2k = 170$) lalu kurangi $3p + 2k = 135 \\implies p = 35$ (Rp35.000) dan $k = 85 - 70 = 15$ (Rp15.000). Kotak kue $= 30 \\div 4 = 7{,}5$ kotak.',
        'Langkah 3 (**Menafsirkan & Mengevaluasi**): Karena kotak kue dijual utuh, $7{,}5$ wajib dibulatkan ke atas menjadi $8$ kotak. Biaya $= 5(35.000) + 8(15.000) = 175.000 + 120.000 = \\text{Rp}295.000$.',
      ],
      answer: '(B) Rp295.000.',
      trapNote:
        'Opsi (A) Rp287.500 adalah jebakan khas karena memakai $7{,}5$ kotak mentah ($175.000 + 112.500$); di dunia nyata katering tidak menjual setengah kotak.',
    },
  },
  {
    id: 'pm-fondasi-statistika',
    subtest: 'PM',
    tier: 'fondasi',
    title: 'Statistika Deskriptif, Rata-rata Berbobot & Evaluasi Tabel',
    summary:
      'Dalam konteks **sosial dan pekerjaan**, data survei atau laporan warga jarang memiliki ukuran kelompok yang sama. Untuk rata-rata gabungan, selalu hitung **total nilai sebenarnya** ($\\sum x = n \\cdot \\bar{x}$), jangan pernah membagi dua angka rata-rata secara polos.\n\nPada tahap **Menafsirkan & Mengevaluasi**, periksa apakah hasil rata-rata lebih condong ke kelompok berjumlah anggota lebih besar dan cek konversi satuan akhir tabel ($\\text{m}^3$ ke liter atau ton ke kilogram).',
    keyFormulas: [
      '$$\\bar{x}_{\\text{gab}} = \\frac{n_1 \\bar{x}_1 + n_2 \\bar{x}_2}{n_1 + n_2}$$',
      '**Uji kewajaran bobot:** $\\bar{x}_{\\text{gab}}$ wajib berada di antara $\\bar{x}_1$ dan $\\bar{x}_2$ serta lebih dekat ke kelompok yang $n$-nya lebih besar',
      '**Laju kenaikan tabel:** $\\frac{\\text{Nilai Baru} - \\text{Nilai Lama}}{\\text{Nilai Lama}} \\times 100\\%$',
    ],
    commonTraps: [
      'Menghitung rata-rata gabungan dengan $\\frac{\\bar{x}_1 + \\bar{x}_2}{2}$ padahal banyak keluarga/siswa tiap kelompok berbeda.',
      'Lupa mengonversi satuan pada tahap akhir (misal hasil tabel masih $\\text{m}^3$ padahal soal meminta liter: $1\\text{ m}^3 = 1.000\\text{ liter}$).',
      'Mencari median langsung dari baris tabel tanpa menjumlahkan frekuensi kumulatif dan mengurutkan kelas nilai.',
    ],
    workedExample: {
      prompt:
        'Data Simulasi (Konteks Sosial): Pemakaian air bersih dua RT dalam sepekan tercatat pada tabel berikut:\n\n| Wilayah | Jumlah Keluarga | Rata-rata ($\\text{m}^3$/keluarga) |\n| :--- | :---: | :---: |\n| RT 01 | $20$ | $4{,}2$ |\n| RT 02 | $30$ | $3{,}7$ |\n\nBerapa rata-rata pemakaian gabungan per keluarga dalam **liter** ($1\\text{ m}^3 = 1.000\\text{ liter}$)? (A) $3.900$, (B) $3.950$, (C) $3.960$, (D) $4.000$, (E) $4.100$.',
      steps: [
        'Inti jawaban: bobot jumlah keluarga RT 02 lebih besar ($30 > 20$), lalu hasil $\\text{m}^3$ dikali $1.000$ menjadi liter.',
        'Langkah 1 (**Merumuskan**): $\\bar{x}_{\\text{gab}} = \\frac{20(4{,}2) + 30(3{,}7)}{20 + 30}$ lalu konversi $\\times 1.000$.',
        'Langkah 2 (**Menggunakan**): Total air $= 84 + 111 = 195\\text{ m}^3$, dibagi $50$ keluarga $= 3{,}9\\text{ m}^3$.',
        'Langkah 3 (**Menafsirkan & Mengevaluasi**): Nilai $3{,}9$ wajar karena lebih dekat ke $3{,}7$ daripada $4{,}2$. Dalam liter: $3{,}9 \\times 1.000 = 3.900$ liter.',
      ],
      answer: '(A) $3.900$ liter.',
      trapNote:
        'Opsi (B) $3.950$ muncul jika menghitung rata-rata polos $\\frac{4{,}2 + 3{,}7}{2} = 3{,}95\\text{ m}^3$ tanpa menimbang jumlah keluarga masing-masing RT.',
    },
  },
  {
    id: 'pm-inti-barisan',
    subtest: 'PM',
    tier: 'inti',
    title: 'Barisan Kontekstual, Pertumbuhan & Skema Angsuran/Cicilan',
    summary:
      'Dalam konteks **pribadi dan pekerjaan**, barisan memodelkan tabungan rutin, kenaikan produksi, atau **skema angsuran/cicilan**. Pada soal cicilan UTBK, selalu periksa **asumsi eksplisit** bunganya — umumnya **bunga tunggal flat** atas sisa pokok pinjaman (setelah uang muka dikurangkan), bukan bunga majemuk atau anuitas bank kecuali dinyatakan lain.\n\nBedakan tajam nilai suku ke-$n$ ($U_n$, misal setoran bulan ke-$12$) vs total akumulasi ($S_n$, misal seluruh tabungan selama $12$ bulan).',
    keyFormulas: [
      '**Aritmetika:** $U_n = a + (n - 1)b, \\quad S_n = \\frac{n}{2}\\bigl(2a + (n - 1)b\\bigr)$',
      '**Geometri:** $U_n = a \\cdot r^{n-1}, \\quad S_n = \\frac{a(r^n - 1)}{r - 1} \\; (r \\neq 1)$',
      '**Cicilan asumsi bunga tunggal flat:** $\\text{Sisa Pokok} = \\text{Harga} - \\text{DP}$, $\\text{Bunga Total} = \\text{Pokok} \\times i_{\\text{thn}} \\times \\frac{\\text{bulan}}{12}$, $\\text{Angsuran} = \\frac{\\text{Pokok} + \\text{Bunga}}{n}$',
    ],
    commonTraps: [
      'Menghitung bunga dari harga tunai penuh dan lupa mengurangkan uang muka (DP) lebih dulu.',
      'Mengalikan bunga tahunan secara penuh untuk tenor di bawah $1$ tahun (misal $6$ bulan harus dikali $\\frac{6}{12} = 0{,}5$, bukan $1$).',
      'Mengira selisih suku tahun $2020$ sampai $2025$ adalah $5$ suku, padahal inklusif berjumlah $6$ suku.',
    ],
    workedExample: {
      prompt:
        'Data Simulasi (Konteks Pribadi): Harga tunai tablet belajar Rp6.000.000 dengan uang muka wajib Rp1.200.000. Tabel di bawah membandingkan dua skema dengan asumsi **bunga tunggal flat** atas sisa pokok pinjaman:\n\n| Skema | Tenor | Bunga Tunggal / Tahun |\n| :--- | :---: | :---: |\n| Skema A | $12$ bulan | $10\\%$ |\n| Skema B | $6$ bulan | $12\\%$ |\n\nBerapa selisih **total uang yang dibayar** antara Skema A dan Skema B? (A) Rp96.000, (B) Rp192.000, (C) Rp240.000, (D) Rp288.000, (E) Rp480.000.',
      steps: [
        'Inti jawaban: karena uang muka dan sisa pokok kedua skema sama, selisih total bayar tepat sama dengan selisih bunganya.',
        'Langkah 1 (**Merumuskan**): Sisa pokok $= 6.000.000 - 1.200.000 = 4.800.000$. Tenor A $= 1$ tahun, tenor B $= \\frac{6}{12} = 0{,}5$ tahun.',
        'Langkah 2 (**Menggunakan**): Bunga A $= 4.800.000 \\times 10\\% \\times 1 = 480.000$. Bunga B $= 4.800.000 \\times 12\\% \\times 0{,}5 = 288.000$.',
        'Langkah 3 (**Menafsirkan & Mengevaluasi**): Selisih $= 480.000 - 288.000 = \\text{Rp}192.000$ (Skema B lebih murah totalnya walau persen tahunannya lebih tinggi karena tenor setengah tahun).',
      ],
      answer: '(B) Rp192.000.',
      trapNote:
        'Opsi (A) Rp96.000 terjadi bila lupa mengonversi $6$ bulan menjadi $0{,}5$ tahun (bunga B terhitung Rp576.000); opsi (C) Rp240.000 muncul bila lupa mengurangkan uang muka Rp1.200.000 dari pokok pinjaman.',
    },
  },
];
