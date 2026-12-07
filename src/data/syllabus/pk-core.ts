import type { SyllabusTopic } from '../../types/study';

export const PK_CORE_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'pk-fondasi-bilangan',
    subtest: 'PK',
    tier: 'fondasi',
    title: 'Operasi Bilangan, Pecahan, Eksponen & Akar',
    summary:
      'Mulai dari dasar hitung cepat: samakan penyebut untuk penjumlahan pecahan, ubah pecahan campuran ke pecahan biasa sebelum mengali/membagi, dan hafalkan pangkat dasar $2^1$ sampai $2^{10}$ serta kuadrat $1^2$ sampai $20^2$.\n\nPada bentuk akar, sederhanakan angka di dalam akar dengan faktor kuadrat sempurna (misal $\\sqrt{72} = 6\\sqrt{2}$) dan rasionalkan penyebut memakai sekawan.',
    keyFormulas: [
      '$$a^m \\cdot a^n = a^{m+n}, \\quad \\frac{a^m}{a^n} = a^{m-n}, \\quad (a^m)^n = a^{mn}$$',
      '$$a^{-n} = \\frac{1}{a^n}, \\quad a^0 = 1 \\; (a \\neq 0), \\quad a^{m/n} = \\sqrt[n]{a^m}$$',
      '**Rasionalisasi penyebut:** $\\frac{c}{\\sqrt{a} - \\sqrt{b}} = \\frac{c(\\sqrt{a} + \\sqrt{b})}{a - b}$',
    ],
    commonTraps: [
      'Mengira $-3^2 = 9$; padahal $-3^2 = -(3^2) = -9$, berbeda dengan $(-3)^2 = 9$.',
      'Memecah akar penjumlahan: $\\sqrt{a^2 + b^2} \\neq a + b$ (contoh: $\\sqrt{9 + 16} = 5$, bukan $3 + 4$).',
      'Lupa membalik pecahan kedua saat operasi pembagian $\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}$.',
    ],
    workedExample: {
      prompt: 'Hitung nilai eksak dari $\\frac{2^{10} - 2^8}{3 \\cdot 2^6}$.',
      steps: [
        'Faktorkan pangkat terkecil pada pembilang: $2^{10} - 2^8 = 2^8(2^2 - 1) = 2^8 \\cdot 3$.',
        'Substitusi kembali ke pecahan: $\\frac{2^8 \\cdot 3}{3 \\cdot 2^6}$.',
        'Coret faktor $3$ dan kurangkan pangkat: $2^{8 - 6} = 2^2 = 4$.',
      ],
      answer: '$4$.',
      trapNote: 'Jangan menghitung $2^{10} = 1024$ secara manual; memfaktorkan pangkat terkecil jauh lebih cepat dan bebas salah hitung.',
    },
  },
  {
    id: 'pk-fondasi-aljabar',
    subtest: 'PK',
    tier: 'fondasi',
    title: 'Persamaan, Pertidaksamaan & Nilai Mutlak',
    summary:
      'Kunci aljabar UTBK adalah memanipulasi bentuk tanpa ekspansi berlebihan. Kenali pola identitas kuadrat untuk mempercepat pemfaktoran.\n\nPada pertidaksamaan, perlakukan seperti persamaan biasa, **kecuali** saat mengali atau membagi kedua ruas dengan bilangan negatif: tanda pertidaksamaan wajib dibalik. Untuk bentuk kuadrat atau pecahan, pindahkan semua suku ke satu ruas lalu uji tanda pada garis bilangan.',
    keyFormulas: [
      '$$a^2 - b^2 = (a - b)(a + b), \\quad (a \\pm b)^2 = a^2 \\pm 2ab + b^2$$',
      '**Nilai mutlak:** $|x| < a \\iff -a < x < a$, dan $|x| > a \\iff x < -a \\text{ atau } x > a$ (untuk $a > 0$)',
      '**Aturan balik tanda:** jika $x < y$ dan $k < 0$, maka $kx > ky$',
    ],
    commonTraps: [
      'Mencoret variabel $x$ pada kedua ruas (misal $x^2 = 3x \\implies x = 3$) sehingga solusi $x = 0$ hilang; selalu faktorkan $x(x - 3) = 0$.',
      'Mengalikan silang pertidaksamaan pecahan $\\frac{1}{x} > 2$ tanpa tahu tanda $x$ positif atau negatif.',
      'Lupa syarat penyebut tidak boleh nol ($x \\neq 0$) saat menuliskan himpunan penyelesaian.',
    ],
    workedExample: {
      prompt: 'Tentukan himpunan penyelesaian dari $|2x - 3| \\le 5$.',
      steps: [
        'Terapkan definisi pertidaksamaan nilai mutlak: $-5 \\le 2x - 3 \\le 5$.',
        'Tambahkan $3$ pada ketiga ruas: $-2 \\le 2x \\le 8$.',
        'Bagi ketiga ruas dengan $2$ (positif, tanda tetap): $-1 \\le x \\le 4$.',
      ],
      answer: '$-1 \\le x \\le 4$.',
      trapNote: 'Jika ruas kanan negatif (misal $|2x - 3| \\le -1$), langsung tidak punya solusi karena nilai mutlak selalu $\\ge 0$.',
    },
  },
  {
    id: 'pk-inti-kuantitas-pq',
    subtest: 'PK',
    tier: 'inti',
    title: 'Strategi Perbandingan Kuantitas P vs Q',
    summary:
      'Soal perbandingan kuantitas tidak selalu menuntut nilai eksak $P$ dan $Q$ — cukup pastikan tanda hubungannya ($P > Q$, $P < Q$, atau $P = Q$) selalu konsisten untuk **semua** nilai variabel yang memenuhi syarat.\n\nJika memungkinkan, sederhanakan kedua kolom secara serentak (kurangi konstanta sama atau bagi bilangan positif sama). Jika masih samar, uji nilai ekstrem dari domain yang diizinkan.',
    keyFormulas: [
      '**4 opsi saling eksklusif:** A = $P > Q$; B = $Q > P$; C = $P = Q$; D = informasi yang diberikan tidak cukup',
      '**Set angka uji wajib:** coba $x \\in \\{-2, -1, -\\frac{1}{2}, 0, \\frac{1}{2}, 1, 2\\}$ sesuai batas syarat soal',
      '**Metode selisih & opsi D:** bandingkan $P - Q$ terhadap $0$; cukup temukan 1 contoh $P > Q$ dan 1 contoh $P \\le Q$ untuk memastikan opsi D',
    ],
    commonTraps: [
      'Hanya menguji bilangan bulat positif (misal $x = 2$), padahal pada pecahan $0 < x < 1$ berlaku $x^2 < x$.',
      'Menganggap $x$ pasti bilangan bulat padahal soal hanya menulis "bilangan real $x$".',
      'Membagi kedua kolom $P$ dan $Q$ dengan variabel yang bisa bernilai negatif atau nol.',
    ],
    workedExample: {
      prompt: 'Diketahui $x > 0$. Bandingkan kuantitas $P = x^2$ dan $Q = x$.',
      steps: [
        'Uji bilangan bulat $x = 2$: didapat $P = 4$ dan $Q = 2$, sehingga $P > Q$.',
        'Uji pecahan murni $x = \\frac{1}{2}$ (tetap memenuhi $x > 0$): didapat $P = \\frac{1}{4}$ dan $Q = \\frac{1}{2}$, sehingga $P < Q$.',
        'Karena arah hubungan berubah tergantung nilai $x$, hubungan $P$ dan $Q$ tidak dapat ditentukan.',
      ],
      answer: 'Informasi yang diberikan tidak cukup untuk memutuskan hubungan $P$ dan $Q$ (Opsi D).',
      trapNote: 'Syarat $x > 0$ tidak otomatis berarti $x$ bilangan bulat! Selalu uji pecahan $\\frac{1}{2}$ dan $1$.',
    },
  },
  {
    id: 'pk-inti-kecukupan-data',
    subtest: 'PK',
    tier: 'inti',
    title: 'Strategi Kecukupan Data Pernyataan (1) & (2)',
    summary:
      'Format Kecukupan Data menguji apakah informasi cukup untuk menghasilkan **satu jawaban tunggal (unik)**, bukan meminta angka akhir yang panjang.\n\nGunakan alur 3 langkah disiplin: (1) uji pernyataan $(1)$ sendirian, (2) **lupakan total** pernyataan $(1)$ lalu uji pernyataan $(2)$ sendirian, dan (3) hanya gabungkan $(1)$ dan $(2)$ jika keduanya gagal secara terpisah.',
    keyFormulas: [
      '**Peta 5 opsi baku:** A = $(1)$ saja cukup; B = $(2)$ saja cukup; C = bersama-sama cukup; D = masing-masing cukup; E = bersama-sama tidak cukup',
      '**Pertanyaan Ya/Tidak:** jawaban "pasti Tidak" tetap dihitung **cukup** selama tidak mendua antara Ya dan Tidak',
      '**Jumlah variabel:** $n$ persamaan linear independen umumnya dibutuhkan untuk menentukan $n$ variabel unik',
    ],
    commonTraps: [
      'Secara tidak sadar membawa informasi dari pernyataan $(1)$ saat sedang menguji pernyataan $(2)$ sendirian.',
      'Mengira persamaan $x^2 = 16$ sudah cukup menentukan nilai $x$, padahal ada dua nilai ($x = 4$ atau $x = -4$) kecuali ada syarat $x > 0$.',
      'Menganggap dua persamaan ekuivalen (misal $x + y = 5$ dan $2x + 2y = 10$) sebagai dua informasi berbeda.',
    ],
    workedExample: {
      prompt:
        'Berapakah nilai bilangan real $x$? Pernyataan (1): $x^2 = 9$. Pernyataan (2): $x < 0$. Putuskan kecukupan pernyataan (1) dan (2).',
      steps: [
        'Uji (1) sendirian: $x^2 = 9 \\implies x = 3$ atau $x = -3$ (ada 2 nilai, tidak unik $\\to$ tidak cukup).',
        'Lupakan (1), uji (2) sendirian: $x < 0$ memuat tak hingga banyak bilangan negatif $\\to$ tidak cukup.',
        'Gabungkan (1) dan (2): dari $x \\in \\{-3, 3\\}$ dengan syarat $x < 0$, tersisa tunggal $x = -3$ $\\to$ cukup bersama-sama.',
      ],
      answer: 'Dua pernyataan bersama-sama cukup, tetapi satu pernyataan saja tidak cukup (Opsi C).',
      trapNote: 'Pada persamaan kuadrat, selalu cek apakah ada akar negatif yang ikut memenuhi sebelum menyatakan pernyataan (1) cukup.',
    },
  },
];
