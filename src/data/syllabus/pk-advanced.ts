import type { SyllabusTopic } from '../../types/study';

export const PK_ADVANCED_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'pk-inti-garis-fungsi-barisan',
    subtest: 'PK',
    tier: 'inti',
    title: 'Persamaan & Gradien Garis, Fungsi, Barisan & Taktik Isian Singkat',
    summary:
      'PK terbaru memperbanyak soal **isian singkat numerik** yang menguji gradien garis lurus (sejajar vs tegak lurus), titik puncak/diskriminan fungsi kuadrat, dan suku barisan bilangan.\n\nBiasakan menuliskan persamaan garis dalam bentuk $y = mx + c$ untuk langsung membaca gradien $m$, dan cek syarat tegak lurus $m_1 \\cdot m_2 = -1$.',
    keyFormulas: [
      '**Gradien 2 titik:** $m = \\frac{y_2 - y_1}{x_2 - x_1}$; sejajar $m_1 = m_2$; tegak lurus $m_1 \\cdot m_2 = -1$',
      '**Persamaan garis:** melalui $(x_1, y_1)$ dengan gradien $m$ adalah $y - y_1 = m(x - x_1)$',
      '**Barisan & fungsi:** $U_n - U_k = (n - k)b$ untuk aritmetika, serta puncak $y = ax^2 + bx + c$ di $x_p = -\\frac{b}{2a}$',
    ],
    commonTraps: [
      'Salah membaca gradien pada bentuk $ax + by = c$: gradiennya $m = -\\frac{a}{b}$, bukan $\\frac{a}{b}$.',
      'Lupa tanda minus pada syarat tegak lurus ($m_2 = -\\frac{1}{m_1}$, bukan $\\frac{1}{m_1}$).',
      'Salah menginput tanda negatif atau bentuk desimal pada soal isian singkat numerik.',
    ],
    workedExample: {
      prompt:
        'Garis $g$ melalui titik $(2, 5)$ dan tegak lurus terhadap garis $2x - y + 4 = 0$. Jika garis $g$ juga melalui $(6, k)$, tentukan nilai $k$ (isian singkat).',
      steps: [
        'Ubah $2x - y + 4 = 0$ menjadi $y = 2x + 4$, sehingga gradiennya $m_1 = 2$.',
        'Karena garis $g$ tegak lurus, gradiennya $m_2 = -\\frac{1}{2}$.',
        'Gunakan rumus gradien antara $(2, 5)$ dan $(6, k)$: $\\frac{k - 5}{6 - 2} = -\\frac{1}{2} \\implies \\frac{k - 5}{4} = -\\frac{1}{2} \\implies k - 5 = -2 \\implies k = 3$.',
      ],
      answer: '$3$.',
      trapNote: 'Memakai rumus gradien 2 titik langsung lebih cepat dibanding menyusun persamaan $y = mx + c$ terlebih dahulu.',
    },
  },
  {
    id: 'pk-hots-fungsi-peluang',
    subtest: 'PK',
    tier: 'hots',
    title: 'Fungsi Komposisi, Geometri Sudut & Peluang Dasar',
    summary:
      'Soal PK tingkat lanjut sering menggabungkan dua konsep singkat: misalnya mencari nilai $f(g(a))$ tanpa menyusun rumus lengkapnya, memakai sifat kesebangunan segitiga pada garis sejajar, atau menghitung peluang "minimal satu" lewat komplemen.\n\nBiasakan memasukkan angka langsung ke fungsi dari dalam ke luar, dan gambar ulang sketsa sudut berpelurus ($180^\\circ$) serta sudut dalam berseberangan.',
    keyFormulas: [
      '$$(f \\circ g)(x) = f(g(x)), \\quad f(a) = b \\iff f^{-1}(b) = a$$',
      '**Invers pecahan linear:** $f(x) = \\frac{ax + b}{cx + d} \\implies f^{-1}(x) = \\frac{-dx + b}{cx - a}$',
      '**Peluang komplemen:** $P(A^c) = 1 - P(A)$ dan $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$',
    ],
    commonTraps: [
      'Tertukar urutan komposisi: $(f \\circ g)(x)$ dikerjakan dari kanan ($g$ dulu baru $f$), bukan sebaliknya.',
      'Lupa bahwa jumlah sudut dalam segi-$n$ adalah $(n - 2) \\times 180^\\circ$, bukan selalu $180^\\circ$.',
      'Salah membedakan permutasi (urutan penting: ketua-sekretaris) dan kombinasi (urutan bebas: tim/komite).',
    ],
    workedExample: {
      prompt:
        'Diketahui $g(x) = 2x - 1$ dan $(f \\circ g)(x) = 4x^2 - 4x + 5$. Berapakah nilai $f(3)$?',
      steps: [
        'Kita tidak perlu mencari rumus $f(x)$ penuh; cukup cari $x$ agar $g(x) = 3$.',
        'Selesaikan $2x - 1 = 3 \\implies 2x = 4 \\implies x = 2$.',
        'Substitusi $x = 2$ ke $(f \\circ g)(2) = f(g(2)) = f(3) = 4(2)^2 - 4(2) + 5 = 16 - 8 + 5 = 13$.',
      ],
      answer: '$13$.',
      trapNote: 'Jangan langsung mensubstitusi $x = 3$ ke $4x^2 - 4x + 5$; angka $3$ adalah keluaran dari $g(x)$, bukan nilai $x$.',
    },
  },
  {
    id: 'pk-hots-statistika-permutasi',
    subtest: 'PK',
    tier: 'hots',
    title: 'Statistika Analisis Data & Permutasi Bersyarat',
    summary:
      'Dua topik langganan skor tinggi PK adalah analisis perubahan data (efek penambahan/pengurangan data terhadap mean & median) serta **permutasi bersyarat** (posisi duduk berdampingan, terpisah, atau objek tertentu wajib di ujung).\n\nUntuk objek yang wajib berdampingan, **ikat menjadi 1 blok** dulu lalu kalikan dengan permutasi internal di dalam blok tersebut.',
    keyFormulas: [
      '**Permutasi berdampingan:** ikat $k$ objek jadi 1 blok $\\to$ total susunan $= (n - k + 1)! \\times k!$',
      '**Permutasi tidak berdampingan:** total semua susunan $-$ susunan berdampingan (atau sisipkan di sela objek lain)',
      '**Median data genap:** rata-rata data ke-$\\frac{n}{2}$ dan ke-$(\\frac{n}{2} + 1)$ setelah **diurutkan**',
    ],
    commonTraps: [
      'Pada blok berdampingan, lupa mengalikan dengan $k!$ untuk pertukaran posisi di dalam blok (misal $AB$ dan $BA$).',
      'Untuk 3 objek "tidak saling bersebelahan", memakai rumus komplemen $n! - (n-2)!3!$ padahal itu hanya membuang kasus ketiganya menempel sekaligus (bukan kasus 2 saja menempel).',
      'Lupa mengurutkan data terlebih dahulu sebelum mencari median atau kuartil.',
    ],
    workedExample: {
      prompt:
        'Lima orang ($A, B, C, D, E$) akan duduk berjajar pada 5 kursi. Berapa banyak cara duduk jika $A$ dan $B$ harus selalu duduk berdampingan?',
      steps: [
        'Ikat $A$ dan $B$ sebagai 1 blok $[AB]$. Kini ada $4$ objek yang disusun: $[AB], C, D, E$.',
        'Banyak cara menyusun $4$ objek tersebut adalah $4! = 24$ cara.',
        'Di dalam blok, $A$ dan $B$ dapat bertukar posisi ($AB$ atau $BA$) sebanyak $2! = 2$ cara. Total: $24 \\times 2 = 48$ cara.',
      ],
      answer: '$48$ cara.',
      trapNote: 'Kesalahan paling sering adalah berhenti di $4! = 24$ tanpa mengalikan $2!$ untuk urutan internal blok.',
    },
  },
];
