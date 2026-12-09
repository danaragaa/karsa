import type { SyllabusTopic } from '../../types/study';

export const PK_ADVANCED_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'pk-inti-garis-fungsi-barisan',
    subtest: 'PK',
    tier: 'inti',
    title: 'Persamaan Garis, Fungsi Kuadrat, Barisan & Isian Singkat',
    summary:
      'Format **isian singkat numerik** resmi SNPMB menuntut ketelitian penuh karena tidak ada opsi ganda untuk menebak. Materi yang sering diuji meliputi gradien garis (sejajar vs tegak lurus), titik puncak/diskriminan fungsi kuadrat, serta suku ke-$n$ barisan.\n\nUbah persamaan garis ke bentuk $y = mx + c$ (atau $ax + by = c \\implies m = -\\frac{a}{b}$) untuk membaca gradien tanpa salah tanda.',
    keyFormulas: [
      '**Gradien 2 titik:** $m = \\frac{y_2 - y_1}{x_2 - x_1}$; sejajar $m_1 = m_2$; tegak lurus $m_1 \\cdot m_2 = -1$',
      '**Persamaan garis & fungsi:** garis $y - y_1 = m(x - x_1)$; puncak $y = ax^2 + bx + c$ di $x_p = -\\frac{b}{2a}$ dengan $D = b^2 - 4ac$',
      '**Barisan:** $U_n - U_k = (n - k)b$ untuk aritmetika, dan $\\frac{U_n}{U_k} = r^{n-k}$ untuk geometri',
    ],
    commonTraps: [
      'Salah membaca gradien pada bentuk $ax + by = c$: gradiennya $m = -\\frac{a}{b}$, bukan $\\frac{a}{b}$.',
      'Lupa tanda minus pada syarat tegak lurus ($m_2 = -\\frac{1}{m_1}$, bukan $\\frac{1}{m_1}$).',
      'Salah ketik tanda negatif, desimal, atau nilai yang ditanya ($x$ vs $y$) pada kotak isian singkat.',
    ],
    workedExample: {
      prompt:
        'Garis $g$ melalui titik $(2, 5)$ dan tegak lurus terhadap garis $2x - y + 4 = 0$. Jika garis $g$ juga melalui $(6, k)$, tentukan nilai $k$ (isian singkat).',
      steps: [
        'Inti langkah: ambil gradien garis acuan, balik dan beri tanda minus untuk gradien tegak lurus, lalu samakan dengan rumus gradien 2 titik.',
        'Langkah 1 — Dari $2x - y + 4 = 0 \\iff y = 2x + 4$, diperoleh $m_1 = 2$. Karena tegak lurus, $m_2 = -\\frac{1}{2}$.',
        'Langkah 2 — Gunakan gradien $(2, 5)$ ke $(6, k)$: $\\frac{k - 5}{6 - 2} = -\\frac{1}{2} \\implies \\frac{k - 5}{4} = -\\frac{1}{2} \\implies k - 5 = -2 \\implies k = 3$.',
      ],
      answer: '$3$.',
      trapNote:
        'Kesalahan yang paling sering membuat isian singkat meleset: lupa tanda minus ($m_2 = \\frac{1}{2}$ memberi jawaban keliru $k = 7$) atau memakai gradien sejajar $m_2 = 2$ (jawaban keliru $k = 13$).',
    },
  },
  {
    id: 'pk-hots-fungsi-peluang',
    subtest: 'PK',
    tier: 'hots',
    title: 'Fungsi Komposisi, Invers & Rangkaian Peluang (2)',
    summary:
      'Inilah **tahap kedua** rangkaian Pencacahan $\\to$ Peluang: gunakan cara mencacah ($C(n,r)$ dan slot) untuk membentuk $P(A) = \\frac{n(A)}{n(S)}$, lalu kendalikan kejadian majemuk.\n\nBedakan tiga hubungan peluang: **saling lepas** ($P(A \\cap B) = 0$, dijumlahkan), **saling bebas** (dengan pengembalian, dikalikan konstan vs tanpa pengembalian yang penyebutnya berkurang), dan **komplemen** untuk soal "minimal satu". Untuk fungsi komposisi $(f \\circ g)(x)$, selalu kerjakan dari dalam ($g$) terlebih dahulu.',
    keyFormulas: [
      '**Komposisi & invers:** $(f \\circ g)(x) = f(g(x))$; $f(a) = b \\iff f^{-1}(b) = a$; untuk $f(x) = \\frac{ax + b}{cx + d}$, $f^{-1}(x) = \\frac{-dx + b}{cx - a}$',
      '**Aturan "Atau" (saling lepas vs umum):** $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$ (jika saling lepas, $P(A \\cap B) = 0$)',
      '**Aturan "Dan" (saling bebas vs bersyarat):** saling bebas $P(A \\cap B) = P(A) \\cdot P(B)$; tanpa pengembalian gunakan $P(A) \\cdot P(B \\mid A)$',
      '**Taktik komplemen:** $P(\\text{minimal } 1) = 1 - P(\\text{tidak satu pun})$',
    ],
    commonTraps: [
      'Menghitung pengambilan **sekaligus** atau **tanpa pengembalian** memakai rumus pengembalian ($P(A) \\cdot P(B)$ berpenyebut sama).',
      'Lupa mengurangkan $P(A \\cap B)$ ketika dua kejadian "atau" masih bisa terjadi bersamaan (tidak saling lepas).',
      'Tertukar urutan fungsi komposisi $(f \\circ g)(x)$ (mengerjakan $f$ dulu sebelum $g$).',
    ],
    workedExample: {
      prompt:
        'Data Simulasi: Sebuah kotak berisi $4$ bola merah dan $3$ bola biru. Jika diambil $2$ bola sekaligus secara acak, berapakah peluang terambil **minimal $1$ bola merah**? (A) $\\frac{1}{7}$, (B) $\\frac{4}{7}$, (C) $\\frac{5}{7}$, (D) $\\frac{6}{7}$, (E) $\\frac{12}{49}$.',
      steps: [
        'Inti jawaban: pakai aturan komplemen — jauh lebih cepat menghitung lawan dari "minimal $1$ merah", yakni terambil $2$ biru.',
        'Langkah 1 — Hitung ruang sampel dengan kombinasi: $n(S) = C(7, 2) = \\frac{7 \\times 6}{2} = 21$.',
        'Langkah 2 — Kejadian komplemen ($2$ biru): $n(B) = C(3, 2) = 3$, sehingga $P(2\\text{ biru}) = \\frac{3}{21} = \\frac{1}{7}$.',
        'Langkah 3 — Maka $P(\\text{minimal } 1\\text{ merah}) = 1 - \\frac{1}{7} = \\frac{6}{7}$.',
      ],
      answer: '(D) $\\frac{6}{7}$.',
      trapNote:
        'Tiga jebakan khas sekaligus: (A) $\\frac{1}{7}$ berhenti di peluang $2$ biru tanpa dikurangkan dari $1$; (B) $\\frac{4}{7}$ hanya menghitung tepat $1$ merah $1$ biru ($\\frac{12}{21}$) dan melupakan kasus $2$ merah; (E) $\\frac{12}{49}$ memakai rumus dengan pengembalian padahal pengambilan sekaligus.',
    },
  },
  {
    id: 'pk-hots-statistika-permutasi',
    subtest: 'PK',
    tier: 'hots',
    title: 'Permutasi Bersyarat & Analisis Perubahan Data Lanjutan',
    summary:
      'Soal HOTS pencacahan dan analisis data sering menggabungkan dua pembatas sekaligus: misalnya posisi **blok berdampingan** plus **syarat ujung**, atau posisi **tidak saling bersebelahan** dengan metode sisipan.\n\nUntuk blok berdampingan, ikat $k$ objek menjadi $1$ blok lalu kalikan permutasi luar dengan $k!$ di dalam blok. Untuk objek **tidak berdampingan**, susun objek bebas lebih dulu lalu sisipkan objek terlarang ke celah-celahnya.',
    keyFormulas: [
      '**Blok berdampingan:** ikat $k$ objek jadi $1$ blok $\\to$ $(n - k + 1)! \\times k!$',
      '**Metode sela (terpisah):** susun $m$ objek bebas dulu ($m!$), lalu pilih celah dari $(m + 1)$ sela yang tersedia ($P(m+1, k)$)',
      '**Efek 1 data baru pada pemusatan:** mean berubah langsung mengikuti $\\sum x_{\\text{baru}}$; median bisa tetap jika nilai baru berada di posisi ujung yang menjaga titik tengah',
    ],
    commonTraps: [
      'Pada blok berdampingan, lupa mengalikan dengan $k!$ untuk pertukaran posisi di dalam blok (misal $AB$ dan $BA$).',
      'Untuk $3$ objek "tidak saling bersebelahan", memakai $n! - (n-2)!3!$ padahal itu hanya membuang kasus ketiganya menempel sekaligus (bukan kasus $2$ saja menempel); wajib pakai metode sela.',
      'Melupakan bahwa syarat "di ujung" memiliki $2$ pilihan posisi (paling kiri atau paling kanan).',
    ],
    workedExample: {
      prompt:
        'Data Simulasi: Lima panitia ($A, B, C, D, E$) akan duduk sejajar di $5$ kursi panggung. Berapa banyak susunan duduk jika $A$ dan $B$ harus duduk berdampingan, sementara $C$ wajib di salah satu kursi ujung? (A) $12$, (B) $18$, (C) $24$, (D) $36$, (E) $48$.',
      steps: [
        'Inti langkah: kunci posisi $C$ di ujung dulu, ikat $A$ dan $B$ jadi $1$ blok $[AB]$, lalu kalikan dengan permutasi internal blok.',
        'Langkah 1 — Kursi ujung ($1$ atau $5$) untuk $C$ memberi $2$ pilihan posisi.',
        'Langkah 2 — Sisa $4$ kursi berurutan diisi $3$ blok ($[AB], D, E$) sebanyak $3! = 6$ cara, dan di dalam blok $A, B$ bertukar dalam $2! = 2$ cara.',
        'Langkah 3 — Kalikan seluruh tahap: $2 \\times 6 \\times 2 = 24$ susunan.',
      ],
      answer: '(C) $24$.',
      trapNote:
        'Opsi (A) $12$ muncul bila lupa $2$ pilihan ujung atau lupa $2!$ pertukaran $AB$/$BA$; opsi (E) $48$ timbul bila hanya menghitung $A, B$ berdampingan ($4! \\times 2!$) dan lupa syarat $C$ wajib di ujung.',
    },
  },
];
