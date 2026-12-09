import type { SyllabusTopic } from '../../types/study';

export const PM_ADVANCED_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'pm-inti-geometri-laju',
    subtest: 'PM',
    tier: 'inti',
    title: 'Geometri Skala, Kecepatan, Debit & Konversi Satuan',
    summary:
      'Dalam konteks **pekerjaan dan pribadi**, soal denah taman, debit mesin, dan jadwal transportasi selalu menyelipkan **jebakan satuan ganda**: liter vs mililiter, jam vs menit, atau $\\text{m}^3$ vs liter. Selalu kunci satu satuan baku di tahap **Merumuskan** sebelum menghitung.\n\nPada tahap **Menafsirkan & Mengevaluasi**, periksa apakah hasil masuk akal secara fisik (misal kerja gabungan harus lebih cepat dari mesin tercepat, dan $1$ jam $10$ menit adalah $70$ menit, bukan $1{,}1$ jam).',
    keyFormulas: [
      '**Konversi wajib:** $1\\text{ jam} = 60\\text{ menit}$; $1\\text{ liter} = 1.000\\text{ mL}$; $1\\text{ m}^3 = 1.000\\text{ liter}$',
      '**Kecepatan & kerja bersama:** $\\bar{v} = \\frac{s_{\\text{total}}}{t_{\\text{total}}}$, pergi-pulang sama $\\bar{v} = \\frac{2v_1 v_2}{v_1 + v_2}$; laju gabungan $\\frac{1}{t_{\\text{gab}}} = \\frac{1}{t_A} + \\frac{1}{t_B}$',
      '**Skala dimensi:** faktor panjang $k \\implies$ luas $k^2$ dan volume $k^3$',
    ],
    commonTraps: [
      'Menulis $1$ jam $10$ menit sebagai $1{,}1$ jam ($66$ menit) atau $110$ menit, padahal seharusnya $70$ menit.',
      'Menghitung kecepatan rata-rata pergi-pulang dengan $\\frac{v_1 + v_2}{2}$ meski waktu pergi dan pulangnya berbeda.',
      'Menjawab angka desimal kemasan ($52{,}5$ botol) tanpa mengecek apakah konteks meminta semua cairan tertampung ($53$) atau hanya botol terisi penuh ($52$).',
    ],
    workedExample: {
      prompt:
        'Data Simulasi (Konteks Pekerjaan): Mesin pengisi sirup bekerja dengan debit tetap $600\\text{ mL/menit}$ selama $1$ jam $10$ menit. Berapa minimal botol berkapasitas $0{,}8\\text{ liter}$ yang harus disiapkan agar **seluruh** sirup tertampung tanpa tumpah? (A) $50$, (B) $52$, (C) $53$, (D) $83$, (E) $525$.',
      steps: [
        'Inti jawaban: samakan waktu ke menit dan volume ke mililiter, lalu bulatkan ke atas agar sisa cairan tetap punya wadah.',
        'Langkah 1 (**Merumuskan**): $1$ jam $10$ menit $= 70$ menit; kapasitas botol $= 0{,}8\\text{ liter} = 800\\text{ mL}$.',
        'Langkah 2 (**Menggunakan**): Total sirup $= 600 \\times 70 = 42.000\\text{ mL}$. Kebutuhan botol $= 42.000 \\div 800 = 52{,}5$ botol.',
        'Langkah 3 (**Menafsirkan & Mengevaluasi**): Jika hanya $52$ botol, tertampung $41.600\\text{ mL}$ dan tersisa $400\\text{ mL}$ tumpah. Maka wajib disiapkan $53$ botol.',
      ],
      answer: '(C) $53$ botol.',
      trapNote:
        'Opsi (B) $52$ lupa bahwa soal menuntut **seluruh** cairan tertampung (bukan botol penuh siap jual); (A) $50$ lahir dari salah konversi $1{,}1\\text{ jam} = 66$ menit ($49{,}5 \\to 50$).',
    },
  },
  {
    id: 'pm-hots-pencacahan-rasio-ilmiah',
    subtest: 'PM',
    tier: 'hots',
    title: 'Pemodelan Ilmiah & Sosial: Konsentrasi, Rasio Laju & Evaluasi Tabel',
    summary:
      'Dalam konteks **ilmiah**, soal PM sering menyajikan tabel komposisi larutan, pengenceran, atau perbandingan dosis/reaksi dengan satuan tercampur (liter dan mililiter).\n\nKuncinya menjaga **kekekalan zat terlarut murni** ($C_1 V_1 + C_2 V_2 = C_{\\text{gab}} V_{\\text{gab}}$) dalam satuan volume yang seragam, lalu melakukan uji kewajaran kadar akhir pada tahap **Menafsirkan & Mengevaluasi**.',
    keyFormulas: [
      '**Kekekalan zat campuran:** $C_1 V_1 + C_2 V_2 + \\dots = C_{\\text{gab}} \\cdot V_{\\text{total}}$ (air murni berkadar $C = 0\\%$ tetap menambah $V_{\\text{total}}$!)',
      '**Bahan pembatas (limiting factor):** jumlah produk maksimal ditentukan oleh rasio persediaan $\\div$ kebutuhan yang nilainya paling kecil',
      '**Uji kewajaran kadar:** kadar akhir wajib berada di antara kadar terendah dan tertinggi komponen penyusunnya',
    ],
    commonTraps: [
      'Lupa menambahkan volume air murni ($0\\%$) ke dalam penyebut $V_{\\text{total}}$ saat menghitung kadar pengenceran.',
      'Mengira kadar campuran adalah rata-rata polos persen komponen padahal volumenya berbeda.',
      'Mencampur angka liter dan mililiter langsung ke perkalian tanpa menyamakan satuan lebih dulu.',
    ],
    workedExample: {
      prompt:
        'Data Simulasi (Konteks Ilmiah): Peneliti mencampur tiga cairan ke dalam satu wadah sesuai tabel:\n\n| Cairan | Volume | Kadar Garam |\n| :--- | :---: | :---: |\n| Larutan X | $0{,}4\\text{ liter}$ | $25\\%$ |\n| Larutan Y | $600\\text{ mL}$ | $10\\%$ |\n| Air Murni | $1\\text{ liter}$ | $0\\%$ |\n\nBerapa persentase kadar garam campuran akhirnya? (A) $8\\%$, (B) $10\\%$, (C) $11{,}7\\%$, (D) $12\\%$, (E) $16\\%$.',
      steps: [
        'Inti jawaban: ubah semua volume ke mililiter, hitung total garam murni, lalu bagi dengan total seluruh cairan termasuk air murni.',
        'Langkah 1 (**Merumuskan**): $V_X = 400\\text{ mL}$, $V_Y = 600\\text{ mL}$, $V_{\\text{air}} = 1.000\\text{ mL}$ $\\implies V_{\\text{total}} = 2.000\\text{ mL}$.',
        'Langkah 2 (**Menggunakan**): Garam murni $= (25\\% \\times 400) + (10\\% \\times 600) + 0 = 100 + 60 = 160\\text{ mL}$. Kadar $= \\frac{160}{2.000} \\times 100\\% = 8\\%$.',
        'Langkah 3 (**Menafsirkan & Mengevaluasi**): Kadar $8\\%$ wajar karena campuran $10\\%$–$25\\%$ diencerkan oleh $1.000\\text{ mL}$ air ($0\\%$), sehingga wajib turun di bawah $10\\%$.',
      ],
      answer: '(A) $8\\%$.',
      trapNote:
        'Opsi (E) $16\\%$ muncul bila lupa memasukkan $1.000\\text{ mL}$ air murni ke total volume penyebut ($\\frac{160}{1.000}$); opsi (C) $11{,}7\\%$ memakai rata-rata polos $(25 + 10 + 0) / 3$.',
    },
  },
  {
    id: 'pm-hots-optimasi-modulo',
    subtest: 'PM',
    tier: 'hots',
    title: 'Optimasi Nilai Ekstrem, Keterbagian & Siklus Modulo',
    summary:
      'Dalam konteks **pekerjaan dan sosial**, fungsi kuadrat memodelkan laba maksimum/biaya minimum, sedangkan modulo memodelkan jadwal berulang.\n\nTahap **Menafsirkan & Mengevaluasi** sangat krusial saat sumbu simetri $x_p = -\\frac{b}{2a}$ menghasilkan **bilangan desimal** (misal $6{,}25$ lusin): jika produksi hanya bisa dalam bilangan bulat, uji bilangan bulat terdekat di kiri dan kanan $x_p$ untuk menentukan nilai terbaik yang sah.',
    keyFormulas: [
      '**Puncak fungsi kuadrat:** $f(x) = ax^2 + bx + c$ mencapai ekstrem di $x_p = -\\frac{b}{2a}$ (uji bulat kiri/kanan jika $x$ harus diskret utuh)',
      '**Siklus modulo:** posisi ke-$N$ pada siklus panjang $k$ mengikuti sisa $N \\bmod k$ (jika sisa $0$, kembali tepat ke posisi akhir siklus/elemen ke-$k$)',
      '**Prinsip terburuk (sarang merpati):** agar pasti mendapat minimal $m$ benda sejenis, hitung skenario terburuk gagal total lalu $+ 1$',
    ],
    commonTraps: [
      'Langsung menjawab nilai puncak desimal $x_p = 6{,}25$ tanpa mengecek bahwa barang hanya diproduksi dalam unit utuh.',
      'Memilih bilangan bulat hasil pembulatan ke atas ($7$) tanpa membandingkan $L(6)$ vs $L(7)$.',
      'Menganggap sisa $0$ pada modulo hari berarti maju $1$ hari lagi, padahal tetap di hari acuan.',
    ],
    workedExample: {
      prompt:
        'Data Simulasi (Konteks Pekerjaan): Sebuah koperasi konveksi memproduksi $x$ lusin seragam (wajib bilangan bulat utuh) dengan keuntungan harian (dalam ratus ribu rupiah) $L(x) = -2x^2 + 25x - 30$. Agar keuntungan maksimum, berapa lusin harus diproduksi dan berapa keuntungannya? (A) $6$ lusin, Rp4.800.000, (B) $6{,}25$ lusin, Rp4.812.500, (C) $7$ lusin, Rp4.700.000, (D) $6$ lusin, Rp4.812.500, (E) $5$ lusin, Rp4.500.000.',
      steps: [
        'Inti jawaban: puncak matematisnya jatuh di angka desimal $6{,}25$, sehingga wajib dievaluasi pada bilangan bulat terdekat ($x = 6$ vs $x = 7$).',
        'Langkah 1 (**Merumuskan**): Karena $a = -2 < 0$, nilai maksimum berada di dekat $x_p = -\\frac{b}{2a}$ dengan syarat $x \\in \\mathbb{Z}^+$.',
        'Langkah 2 (**Menggunakan**): $x_p = -\\frac{25}{2(-2)} = 6{,}25$. Uji dua bulat terdekat: $L(6) = -2(36) + 25(6) - 30 = -72 + 150 - 30 = 48$; dan $L(7) = -2(49) + 25(7) - 30 = -98 + 175 - 30 = 47$.',
        'Langkah 3 (**Menafsirkan & Mengevaluasi**): Karena $6{,}25$ lebih dekat ke $6$ ($48 > 47$), produksi terbaik adalah $6$ lusin dengan laba $48 \\times 100.000 = \\text{Rp}4.800.000$.',
      ],
      answer: '(A) $6$ lusin, Rp4.800.000.',
      trapNote:
        'Opsi (B) $6{,}25$ lusin berhenti sebelum tahap evaluasi dunia nyata (konveksi tak bisa membuat $6{,}25$ lusin sesuai syarat soal); opsi (C) salah memilih bulat tetangga yang lebih jauh dari puncak.',
    },
  },
];
