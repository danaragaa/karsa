import type { SyllabusTopic } from '../../types/study';

export const PU_ADVANCED_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'pu-inti-pola-bilangan',
    subtest: 'PU',
    tier: 'inti',
    title: 'Deret Angka, Larik Lompat & Operator Simbol',
    summary:
      'Untuk deret angka, cek pola secara berurutan dari yang paling sederhana: selisih 1 tingkat, selisih 2 tingkat, rasio kali/bagi, lalu pola **larik lompat** (suku ganjil sendiri, suku genap sendiri) dan Fibonacci.\n\nUntuk soal operator buatan seperti $a \\star b$, substitusi angka persis mengikuti posisi variabelnya, kerjakan yang di dalam kurung lebih dulu.',
    keyFormulas: [
      '**Uji cepat deret:** selisih konstan $\\to$ selisih bertingkat $\\to$ larik lompat 2/3 $\\to$ pola kuadrat/prima',
      '**Fibonacci umum:** $U_n = U_{n-1} + U_{n-2}$ (cek apakah suku baru merupakan jumlah 2 suku sebelumnya)',
      '**Operator simbol:** jika $a \\star b = a^2 - 2b$, maka $(3 \\star 1) \\star 2 = 7 \\star 2 = 49 - 4 = 45$',
    ],
    commonTraps: [
      'Terlalu lama memaksa mencari 1 pola berurutan padahal deret naik-turun merupakan 2 larik selang-seling.',
      'Salah urutan substitusi pada operator non-komutatif ($a \\star b \\neq b \\star a$).',
      'Lupa aturan tanda negatif saat mensubstitusi bilangan negatif ke dalam kuadrat pada rumus simbol.',
    ],
    workedExample: {
      prompt: 'Tentukan dua suku berikutnya dari barisan: $5, 12, 8, 16, 11, 20, \\dots, \\dots$',
      steps: [
        'Karena barisan naik-turun, pisahkan menjadi dua larik selang-seling (posisi ganjil dan posisi genap).',
        'Larik ganjil: $5, 8, 11, \\dots$ bertambah $+3$ tiap langkah, sehingga suku berikutnya $11 + 3 = 14$.',
        'Larik genap: $12, 16, 20, \\dots$ bertambah $+4$ tiap langkah, sehingga suku berikutnya $20 + 4 = 24$.',
      ],
      answer: '$14$ dan $24$.',
      trapNote: 'Jangan tertukar urutan penulisan dua suku: suku ke-7 milik larik ganjil ($14$), baru suku ke-8 milik larik genap ($24$).',
    },
  },
  {
    id: 'pu-hots-analitik',
    subtest: 'PU',
    tier: 'hots',
    title: 'Penalaran Analitik: Urutan & Penjadwalan',
    summary:
      'Soal analitik (posisi duduk, urutan antrean, jadwal piket) menjadi jauh lebih mudah bila langsung divisualisasikan dengan slot nomor $1, 2, 3, \\dots$ atau tanda ketaksamaan ($A > B$).\n\nKunci **syarat pasti (absolut)** terlebih dahulu (misal "$C$ duduk di kursi 3"), baru masukkan syarat berpasangan dan syarat bersyarat ("jika $A$ di ujung, maka...").',
    keyFormulas: [
      '**Notasi cepat:** gunakan $A > B$ untuk "lebih dulu/tinggi", $[AB]$ untuk "bersebelahan", dan $\\neq$ untuk larangan posisi',
      '**Strategi eliminasi:** cek tiap opsi terhadap syarat paling ketat satu per satu — sering langsung tersisa 1 jawaban',
      '**Kasus cabang:** bila ada 2 kemungkinan tata letak, buat 2 baris slot singkat daripada menebak di kepala',
    ],
    commonTraps: [
      'Menganggap "$A$ di antara $B$ dan $C$" berarti ketiganya harus langsung bersebelahan tanpa disisipi orang lain.',
      'Menganggap "$A$ dan $B$ bersebelahan" hanya berarti urutan $AB$, padahal bisa juga $BA$.',
      'Salah membaca kata kunci "harus benar" (berlaku di semua skenario) vs "mungkin benar" (cukup 1 skenario valid).',
    ],
    workedExample: {
      prompt:
        'Lima siswa $A, B, C, D, E$ antre berurutan dari depan (1) ke belakang (5). Diketahui: $C$ tepat di posisi 3, $A$ di depan $B$, $D$ bersebelahan dengan $C$, dan $E$ tidak di posisi 5. Jika $D$ di posisi 2, siapa yang PASTI di posisi 5?',
      steps: [
        'Tulis 5 slot dan isi syarat absolut: posisi $3 = C$, posisi $2 = D$ ($\\_ , D, C, \\_ , \\_$).',
        'Sisa posisi adalah $1, 4, 5$ untuk $A, B, E$. Karena $E \\neq 5$, maka $E$ hanya bisa di posisi $1$ atau $4$.',
        'Karena $A$ harus di depan $B$ ($A < B$), $A$ tidak mungkin di posisi $5$. Maka satu-satunya yang tersisa untuk posisi $5$ adalah $B$.',
      ],
      answer: '$B$ pasti berada di posisi 5.',
      trapNote: 'Selalu cek apakah ada 2 cabang valid untuk $A$ dan $E$ ($A=1, E=4$ atau $E=1, A=4$); keduanya tetap menempatkan $B$ di posisi 5.',
    },
  },
  {
    id: 'pu-hots-kuantitatif-aljabar',
    subtest: 'PU',
    tier: 'hots',
    title: 'Penalaran Kuantitatif: Aljabar 2 Variabel & Tabel Proporsi',
    summary:
      'Blok Penalaran Kuantitatif di PU tidak menguji rumus kalkulus rumit, melainkan ketangkasan menyusun persamaan 2 variabel sederhana dan membaca tabel proporsi/persentase secara akurat — termasuk format **isian singkat**.\n\nUbah informasi kalimat menjadi dua persamaan ringkas lalu pakai eliminasi langsung atau substitusi cepat.',
    keyFormulas: [
      '**Eliminasi cepat 2 variabel:** samakan koefisien variabel yang TIDAK ditanyakan agar langsung dapat variabel target',
      '**Perbandingan bagian:** jika rasio $A : B = m : n$ dan selisihnya $d$, maka nilai $1$ bagian adalah $\\frac{d}{|m - n|}$',
      '**Cek satuan isian singkat:** pastikan jawaban akhir sesuai satuan yang diminta (ribu rupiah vs rupiah penuh)',
    ],
    commonTraps: [
      'Menjawab nilai variabel pertama ($x$) padahal pertanyaan meminta nilai variabel kedua ($y$) atau jumlahnya ($x + y$).',
      'Lupa mengalikan faktor rasio saat menghitung total dari selisih dua kuantitas.',
      'Salah membaca kolom tabel (tertukar antara jumlah unit dan persentase kenaikan).',
    ],
    workedExample: {
      prompt:
        'Di sebuah kedai, harga 2 kopi dan 3 roti adalah Rp58.000, sedangkan harga 4 kopi dan 1 roti adalah Rp66.000. Berapa harga 1 kopi dan 1 roti (dalam ribuan rupiah)?',
      steps: [
        'Misalkan harga kopi $k$ dan roti $r$ (dalam ribu): $2k + 3r = 58$ dan $4k + r = 66$.',
        'Jumlahkan kedua persamaan: $6k + 4r = 124 \\implies 3k + 2r = 62$. Atau kalikan persamaan pertama dengan $2$: $4k + 6r = 116$.',
        'Kurangkan $(4k + 6r) - (4k + r) = 116 - 66 \\implies 5r = 50 \\implies r = 10$. Substitusi: $4k + 10 = 66 \\implies k = 14$. Jadi $k + r = 24$.',
      ],
      answer: '$24$ (Rp24.000).',
      trapNote: 'Pada isian singkat, selalu periksa apakah soal meminta angka $24$ (dalam ribuan) atau $24000$.',
    },
  },
];
