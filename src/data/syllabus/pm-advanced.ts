import type { SyllabusTopic } from '../../types/study';

export const PM_ADVANCED_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'pm-inti-geometri-laju',
    subtest: 'PM',
    tier: 'inti',
    title: 'Geometri Skala, Kecepatan & Debit Kerja',
    summary:
      'Banyak soal PM berlatar denah taman, tangki air, jadwal kereta, atau dua mesin yang bekerja bersamaan. Kuncinya adalah menyamakan satuan di awal (meter vs sentimeter, jam vs menit, liter vs $\\text{m}^3$).\n\nUntuk pekerjaan atau pengisian tangki bersama, jumlahkan **laju kerjanya** (bagian per jam), jangan pernah menjumlahkan waktunya.',
    keyFormulas: [
      '**Kecepatan rata-rata:** $\\bar{v} = \\frac{s_{\\text{total}}}{t_{\\text{total}}}$, untuk jarak pergi-pulang sama: $\\bar{v} = \\frac{2v_1 v_2}{v_1 + v_2}$',
      '**Laju kerja gabungan:** $\\frac{1}{t_{\\text{gab}}} = \\frac{1}{t_A} + \\frac{1}{t_B}$ (kurangi jika ada pipa kuras/bocor)',
      '**Konversi volume & skala:** $1\\text{ m}^3 = 1000\\text{ liter}$; faktor skala panjang $k \\implies$ luas $k^2$, volume $k^3$',
    ],
    commonTraps: [
      'Menghitung kecepatan rata-rata pergi-pulang dengan $\\frac{v_1 + v_2}{2}$ padahal waktu tempuh pergi dan pulang berbeda.',
      'Lupa mengalikan faktor skala kuadrat ($k^2$) saat menghitung luas atau kubik ($k^3$) saat menghitung volume.',
      'Pada soal berpapasan dengan jam berangkat berbeda, lupa menghitung jarak yang sudah ditempuh kendaraan pertama sebelum kendaraan kedua jalan.',
    ],
    workedExample: {
      prompt:
        'Pipa A dapat mengisi penuh sebuah tangki dalam $6$ jam, sedangkan Pipa B dalam $3$ jam. Jika kedua pipa dibuka bersamaan dari kondisi kosong, berapa jam tangki penuh?',
      steps: [
        '**Formulating:** Jumlahkan laju pengisian per jam: $\\frac{1}{t_{\\text{gab}}} = \\frac{1}{6} + \\frac{1}{3}$.',
        '**Employing:** Samakan penyebut: $\\frac{1}{6} + \\frac{2}{6} = \\frac{3}{6} = \\frac{1}{2}$, sehingga $t_{\\text{gab}} = 2$ jam.',
        '**Interpreting:** Waktu gabungan ($2$ jam) lebih cepat daripada pipa tercepat ($3$ jam) — hasil masuk akal.',
      ],
      answer: '$2$ jam.',
      trapNote: 'Waktu kerja gabungan harus selalu lebih kecil dari waktu pekerja tercepat; jika lebih besar, pasti ada salah balik pecahan.',
    },
  },
  {
    id: 'pm-hots-pencacahan-rasio-ilmiah',
    subtest: 'PM',
    tier: 'hots',
    title: 'Kaidah Pencacahan Terapan & Pemodelan Rasio Laju/Reaksi Ilmiah',
    summary:
      'Soal terapan PM dapat memadukan **kaidah pencacahan** (aturan perkalian rute/PIN, kombinasi pemilihan tim dengan syarat) dengan **pemodelan rasio ilmiah** (konsentrasi larutan, pengenceran, atau proporsi bahan reaksi sederhana).\n\nPada pencampuran/pengenceran, jaga jumlah **zat terlarut murni** tetap kekal ($C_1 V_1 + C_2 V_2 = C_{\\text{gab}} V_{\\text{gab}}$).',
    keyFormulas: [
      '**Aturan perkalian & kombinasi:** $C(n, r) = \\frac{n!}{r!(n - r)!}$ untuk pemilihan tanpa memperhatikan urutan',
      '**Kekekalan zat campuran:** $C_1 V_1 + C_2 V_2 = C_{\\text{gab}}(V_1 + V_2)$ (untuk air murni, $C = 0\\%$)',
      '**Proporsi reaksi/resep:** batasi hasil maksimum oleh **bahan pembatas** (rasio persediaan dibagi kebutuhan terkecil)',
    ],
    commonTraps: [
      'Menghitung konsentrasi campuran dengan rata-rata polos $\\frac{C_1 + C_2}{2}$ padahal volume kedua larutan berbeda.',
      'Pada pemilihan tim "minimal 1 putri", memakai $C(n,1) \\times C(\\text{sisa}, k-1)$ yang menyebabkan penghitungan ganda — gunakan komplemen: Total $-$ (0 putri).',
      'Lupa menambahkan volume air murni ke total volume penyebut saat soal pengenceran.',
    ],
    workedExample: {
      prompt:
        'Sebanyak $200\\text{ mL}$ larutan garam $30\\%$ dicampur dengan $300\\text{ mL}$ larutan garam $10\\%$. Berapa persentase kadar garam larutan campurannya?',
      steps: [
        '**Formulating:** Hitung jumlah garam murni masing-masing lalu bagi total volume $200 + 300 = 500\\text{ mL}$.',
        '**Employing:** Garam murni $= (0{,}30 \\times 200) + (0{,}10 \\times 300) = 60 + 30 = 90\\text{ mL}$.',
        '**Interpreting:** Kadar campuran $= \\frac{90}{500} \\times 100\\% = 18\\%$ (berada di antara $10\\%$ dan $30\\%$, lebih dekat ke $10\\%$).',
      ],
      answer: '$18\\%$.',
      trapNote: 'Selalu cek kewajaran kadar akhir: wajib berada di antara kedua kadar awal dan condong ke volume yang lebih besar.',
    },
  },
  {
    id: 'pm-hots-optimasi-modulo',
    subtest: 'PM',
    tier: 'hots',
    title: 'Optimasi Ekstrem, Keterbagian & Siklus Modulo',
    summary:
      'Soal HOTS PM sering menanyakan biaya minimum, pendapatan maksimum, hari ke-$N$, atau jumlah pengambilan minimum agar pasti mendapat warna tertentu.\n\nModelkan fungsi objektif sebagai fungsi kuadrat atau pertidaksamaan linear untuk optimasi. Untuk pola berulang (hari, lampu, digit satuan), cari panjang siklusnya lalu pakai sisa pembagian (modulo).',
    keyFormulas: [
      '**Puncak fungsi kuadrat:** $f(x) = ax^2 + bx + c$ mencapai ekstrem di $x_p = -\\frac{b}{2a}$',
      '**Siklus modulo:** posisi ke-$N$ pada siklus panjang $k$ sama dengan sisa $N \\bmod k$ (jika sisa $0$, berarti elemen ke-$k$)',
      '**Prinsip sarang merpati:** untuk memastikan minimal $m$ objek sejenis, hitung skenario terburuk lalu $+ 1$',
    ],
    commonTraps: [
      'Saat mencari nilai $x$ untuk fungsi maksimum, langsung menjawab $x_p$ padahal soal menanyakan nilai maksimum $f(x_p)$ — atau sebaliknya.',
      'Lupa bahwa jumlah barang harus bilangan bulat sehingga perlu mengecek bilangan bulat terdekat di kiri/kanan $x_p$.',
      'Menganggap sisa $0$ pada siklus hari berarti "hari berikutnya", padahal sisa $0$ kembali tepat ke hari awal siklus.',
    ],
    workedExample: {
      prompt:
        'Sebuah usaha menjual $x$ paket per hari dengan fungsi keuntungan (dalam ribu rupiah) $L(x) = -2x^2 + 80x - 300$. Berapa paket yang harus terjual agar keuntungan maksimum, dan berapa keuntungan maksimumnya?',
      steps: [
        '**Formulating:** Koefisien $a = -2 < 0$ berarti kurva membuka ke bawah sehingga puncak adalah titik maksimum.',
        '**Employing:** $x_p = -\\frac{b}{2a} = -\\frac{80}{2(-2)} = 20$ paket. Substitusi: $L(20) = -2(400) + 80(20) - 300 = -800 + 1600 - 300 = 500$.',
        '**Interpreting:** Keuntungan maksimum Rp500.000 tercapai saat terjual $20$ paket (bilangan bulat valid).',
      ],
      answer: '$20$ paket dengan keuntungan maksimum Rp500.000.',
      trapNote: 'Baca teliti apakah pertanyaan meminta jumlah unit ($x_p = 20$) atau nilai keuntungan maksimumnya ($L(20) = 500$).',
    },
  },
];
