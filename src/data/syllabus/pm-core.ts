import type { SyllabusTopic } from '../../types/study';

export const PM_CORE_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'pm-fondasi-rasio-persen',
    subtest: 'PM',
    tier: 'fondasi',
    title: 'Siklus Pemodelan: Rasio, Persentase & Sistem Persamaan Cerita',
    summary:
      'Penalaran Matematika selalu mengikuti siklus 3 tahap: **Formulating** (ubah cerita jadi persamaan/rasio), **Employing** (eksekusi hitung bersih), lalu **Interpreting & Evaluating** (cek kelayakan hasil terhadap konteks nyata).\n\nKata "dari" berarti kali, "lebih besar $20\\%$" berarti dikali $1{,}2$. Bedakan perbandingan **senilai**, **berbalik nilai**, dan sistem persamaan linear dua variabel (SPLDV) pada skenario tarif/paket.',
    keyFormulas: [
      '**Perubahan persen & diskon bertingkat:** $\\text{Akhir} = \\text{Awal} \\times (1 \\pm r)$; diskon $a\\%$ lalu $b\\%$ memakai $(1 - a)(1 - b)$',
      '**Berbalik nilai:** $x_1 \\cdot y_1 = x_2 \\cdot y_2$ (jumlah pekerja $\\times$ lama hari $=$ total beban kerja)',
      '**Pemodelan SPLDV:** tentukan 2 variabel jelas ($x, y$), susun 2 persamaan biaya/jumlah, lalu uji kelayakan hasilnya',
    ],
    commonTraps: [
      'Menjumlahkan diskon bertingkat $20\\% + 30\\%$ menjadi $50\\%$; seharusnya bayar $0{,}8 \\times 0{,}7 = 0{,}56$ (diskon total $44\\%$).',
      'Menghitung persentase untung/rugi terhadap harga jual, padahal patokan standar selalu **harga beli**.',
      'Lupa tahap *Interpreting*: jawaban matematis berupa pecahan padahal konteks soal menuntut jumlah barang bulat.',
    ],
    workedExample: {
      prompt:
        'Sebuah toko memberi diskon $20\\%$ lalu diskon tambahan $10\\%$ dari harga setelah diskon untuk pembelian minimal Rp200.000. Jika harga awal jaket Rp250.000, berapa harga akhirnya?',
      steps: [
        '**Formulating:** Karena Rp250.000 $\\ge$ Rp200.000, kedua diskon berlaku berurutan dengan faktor $(1 - 0{,}2)(1 - 0{,}1)$.',
        '**Employing:** Hitung $250.000 \\times 0{,}8 = 200.000$, lalu $200.000 \\times 0{,}9 = 180.000$.',
        '**Interpreting:** Total potongan adalah Rp70.000 ($28\\%$, bukan $30\\%$) dan harga akhir Rp180.000.',
      ],
      answer: 'Rp180.000.',
      trapNote: 'Diskon $20\\% + 10\\%$ bertingkat menghasilkan diskon efektif $28\\%$, bukan $30\\%$.',
    },
  },
  {
    id: 'pm-fondasi-statistika',
    subtest: 'PM',
    tier: 'fondasi',
    title: 'Statistika Deskriptif, Rata-rata & Interpretasi Grafik Data',
    summary:
      'Soal PM sangat sering menampilkan tabel survei, diagram batang, atau grafik garis. Fokus pada 3 ukuran utama: rata-rata (mean), nilai tengah setelah diurutkan (median), dan nilai paling sering muncul (modus).\n\nUntuk soal rata-rata gabungan atau perubahan data, langsung gunakan **jumlah total data** ($\\sum x = n \\cdot \\bar{x}$) agar hitungan jauh lebih singkat.',
    keyFormulas: [
      '$$\\bar{x}_{\\text{gab}} = \\frac{n_1 \\bar{x}_1 + n_2 \\bar{x}_2}{n_1 + n_2}$$',
      '**Transformasi data:** jika semua data dikali $a$ lalu ditambah $b$, maka $\\bar{x}_{\\text{baru}} = a\\bar{x} + b$, sedangkan jangkauan hanya dikali $|a|$',
      '**Laju kenaikan:** $\\frac{\\text{Nilai Baru} - \\text{Nilai Lama}}{\\text{Nilai Lama}} \\times 100\\%$',
    ],
    commonTraps: [
      'Mencari median langsung dari urutan tabel mentah tanpa mengurutkan nilai dari kecil ke besar terlebih dahulu.',
      'Menghitung rata-rata gabungan dengan membagi dua rata-rata kelas $\\frac{\\bar{x}_1 + \\bar{x}_2}{2}$ padahal jumlah siswanya berbeda.',
      'Tertukar antara "kenaikan absolut tertinggi" (selisih nilai) dan "kenaikan persentase tertinggi" (rasio terhadap tahun awal).',
    ],
    workedExample: {
      prompt:
        'Rata-rata nilai ujian 20 siswa kelas A adalah $75$, sedangkan rata-rata 30 siswa kelas B adalah $85$. Berapa rata-rata gabungan kedua kelas tersebut?',
      steps: [
        '**Formulating:** Gunakan rumus rata-rata berbobot $\\bar{x}_{\\text{gab}} = \\frac{n_A \\bar{x}_A + n_B \\bar{x}_B}{n_A + n_B}$.',
        '**Employing:** Hitung total nilai $= 20(75) + 30(85) = 1500 + 2550 = 4050$, dibagi $20 + 30 = 50$.',
        '**Interpreting:** $\\bar{x}_{\\text{gab}} = \\frac{4050}{50} = 81$ (lebih dekat ke $85$ karena kelas B lebih banyak siswanya).',
      ],
      answer: '$81$.',
      trapNote: 'Cek kewajaran: jika hasilmu $80$ (rata-rata polos $75$ dan $85$), berarti bobot jumlah siswa terlupakan.',
    },
  },
  {
    id: 'pm-inti-barisan',
    subtest: 'PM',
    tier: 'inti',
    title: 'Barisan Kontekstual, Pertumbuhan & Skema Angsuran/Cicilan',
    summary:
      'Kenali pola perubahan antarperiode: bertambah **konstan** (barisan aritmetika) vs tumbuh dengan **rasio tetap** (barisan geometri). Pada soal **skema angsuran/cicilan tetap** atau bunga tunggal, perhatikan bunga per bulan ($\\frac{\\text{bunga tahunan}}{12}$) dan total cicilan $n$ bulan.\n\nSelalu cek apakah soal menanyakan nilai **pada periode** ke-$n$ ($U_n$) atau **akumulasi total** selama $n$ periode ($S_n$).',
    keyFormulas: [
      '$$U_n = a + (n - 1)b, \\quad S_n = \\frac{n}{2}\\bigl(2a + (n - 1)b\\bigr) = \\frac{n}{2}(a + U_n)$$',
      '$$U_n = a \\cdot r^{n-1}, \\quad S_n = \\frac{a(r^n - 1)}{r - 1} \\; (r \\neq 1), \\quad S_\\infty = \\frac{a}{1 - r} \\; (|r| < 1)$$',
      '**Angsuran tetap bunga tunggal:** $\\text{Cicilan/bulan} = \\frac{\\text{Pokok} \\times (1 + i \\cdot t)}{n}$',
    ],
    commonTraps: [
      'Salah menghitung banyak suku $n$: dari tahun $2020$ sampai $2025$ ada $2025 - 2020 + 1 = 6$ tahun, bukan $5$.',
      'Pada skema angsuran, lupa mengonversi bunga tahunan ke periode cicilan (misal 6 bulan = $0{,}5$ tahun).',
      'Tertukar antara $U_n$ (angsuran/produksi bulan ke-12) dan $S_n$ (total akumulasi selama 12 bulan).',
    ],
    workedExample: {
      prompt:
        'Seseorang membeli laptop Rp12.000.000 dengan uang muka Rp2.000.000. Sisanya dicicil selama 10 bulan dengan bunga tunggal $12\\%$ per tahun. Berapa angsuran per bulan?',
      steps: [
        '**Formulating:** Sisa pokok pinjaman $= 12.000.000 - 2.000.000 = 10.000.000$. Tenor $10$ bulan $= \\frac{10}{12}$ tahun dengan bunga $12\\%$/tahun ($1\\%$/bulan).',
        '**Employing:** Total bunga 10 bulan $= 10\\% \\times 10.000.000 = 1.000.000$, sehingga total dibayar $= 11.000.000$.',
        '**Interpreting:** Angsuran per bulan $= \\frac{11.000.000}{10} = 1.100.000$ rupiah.',
      ],
      answer: 'Rp1.100.000 per bulan.',
      trapNote: 'Jangan menghitung bunga dari harga penuh Rp12.000.000 — uang muka wajib dikurangkan terlebih dahulu!',
    },
  },
];
