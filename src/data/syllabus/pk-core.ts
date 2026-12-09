import type { SyllabusTopic } from '../../types/study';

export const PK_CORE_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'pk-fondasi-bilangan',
    subtest: 'PK',
    tier: 'fondasi',
    title: 'Operasi Bilangan, Pecahan, Eksponen & Akar',
    summary:
      'Kunci hitung cepat PK adalah **menyederhanakan sebelum mengalikan**. Samakan penyebut pecahan, ubah desimal ke pecahan sederhana, lalu faktorkan pangkat terkecil pada penjumlahan eksponen agar faktor sekutu langsung bisa dicoret.\n\nJuga pahami sifat bilangan khusus pada domain pecahan murni ($0 < x < 1$) dan basis negatif: di antara $0$ dan $1$, akar justru memperbesar nilai ($\\sqrt{0{,}25} = 0{,}5 > 0{,}25$), sedangkan pangkat memperkecilnya ($0{,}5^2 = 0{,}25$).',
    keyFormulas: [
      '$$a^m \\cdot a^n = a^{m+n}, \\quad \\frac{a^m}{a^n} = a^{m-n}, \\quad (a^m)^n = a^{mn}$$',
      '$$a^{-n} = \\frac{1}{a^n}, \\quad a^0 = 1 \\; (a \\neq 0), \\quad a^{m/n} = \\sqrt[n]{a^m}$$',
      '**Rasionalisasi penyebut:** $\\frac{c}{\\sqrt{a} - \\sqrt{b}} = \\frac{c(\\sqrt{a} + \\sqrt{b})}{a - b}$ (syarat $a \\neq b$ dan penyebut $\\neq 0$)',
      '**Domain khusus $0 < x < 1$:** berlaku $x^2 < x < \\sqrt{x}$; untuk $x > 1$ arahnya berbalik $\\sqrt{x} < x < x^2$',
    ],
    commonTraps: [
      'Mengira $-3^2 = 9$; padahal $-3^2 = -(3^2) = -9$, berbeda dengan $(-3)^2 = 9$.',
      'Memecah akar penjumlahan: $\\sqrt{a^2 + b^2} \\neq a + b$ (contoh: $\\sqrt{9 + 16} = 5$, bukan $3 + 4$).',
      'Menganggap bilangan berpangkat genap selalu membesar: pada $0 < x < 1$, kuadratnya justru lebih kecil daripada nilai awalnya.',
    ],
    workedExample: {
      prompt:
        'Hitung nilai eksak dari $\\frac{2^{10} - 2^8}{3 \\cdot 2^6}$: (A) $\\frac{1}{4}$, (B) $2$, (C) $4$, (D) $8$, (E) $16$.',
      steps: [
        'Inti langkah: jangan hitung $2^{10} = 1024$ dulu, faktorkan pangkat terkecil $2^8$ agar langsung tercoret.',
        'Langkah 1 — Faktorkan pembilang: $2^{10} - 2^8 = 2^8(2^2 - 1) = 2^8 \\cdot 3$.',
        'Langkah 2 — Substitusi dan coret: $\\frac{2^8 \\cdot 3}{3 \\cdot 2^6} = 2^{8 - 6} = 2^2 = 4$.',
      ],
      answer: '(C) $4$.',
      trapNote:
        'Opsi (B) $2$ muncul jika keliru mengurangkan pangkat langsung ($2^{10} - 2^8$ dikira $2^2$) atau salah mencoret $8 - 6 = 1$; opsi (D) $8$ muncul bila lupa membagi habis angka $3$.',
    },
  },
  {
    id: 'pk-fondasi-aljabar',
    subtest: 'PK',
    tier: 'fondasi',
    title: 'Persamaan, Pertidaksamaan & Nilai Mutlak',
    summary:
      'Pada aljabar PK, hindari ekspansi panjang dan selalu kunci **syarat domain** sebelum menyederhanakan: penyebut pecahan tidak boleh nol, isi akar genap harus $\\ge 0$, dan variabel tidak boleh dicoret begitu saja dari kedua ruas.\n\nPada pertidaksamaan pecahan, **jangan pernah mengalikan silang** variabel yang tandanya belum pasti positif atau negatif; pindahkan semua suku ke satu ruas, samakan penyebut, lalu uji titik pada garis bilangan.',
    keyFormulas: [
      '$$a^2 - b^2 = (a - b)(a + b), \\quad (a \\pm b)^2 = a^2 \\pm 2ab + b^2$$',
      '**Nilai mutlak:** $|x| < a \\iff -a < x < a$, dan $|x| > a \\iff x < -a \\text{ atau } x > a$ (untuk $a > 0$)',
      '**Aturan balik tanda:** jika $x < y$ dan $k < 0$, maka $kx > ky$',
      '**Pertidaksamaan pecahan:** ubah menjadi $\\frac{P(x)}{Q(x)} \\ge 0$ lalu uji garis bilangan; pembuat nol penyebut ($Q(x) = 0$) selalu terbuka',
    ],
    commonTraps: [
      'Mengalikan silang pertidaksamaan $\\frac{x+3}{x-1} \\ge 2$ menjadi $x + 3 \\ge 2(x - 1)$ tanpa tahu apakah $x - 1$ positif atau negatif.',
      'Mencoret variabel pada kedua ruas ($x^2 = 3x \\implies x = 3$) sehingga solusi $x = 0$ hilang; selalu faktorkan $x(x - 3) = 0$.',
      'Mengikutsertakan pembuat nol penyebut sebagai solusi ketika tanda soal $\\ge$ atau $\\le$.',
    ],
    workedExample: {
      prompt:
        'Berapa banyak bilangan bulat $x$ yang memenuhi pertidaksamaan $\\frac{x + 3}{x - 1} \\ge 2$? (A) $2$, (B) $3$, (C) $4$, (D) $5$, (E) tak hingga.',
      steps: [
        'Inti langkah: kunci syarat penyebut $x \\neq 1$, lalu nolkan ruas kanan tanpa mengali silang.',
        'Langkah 1 — Satukan ke ruas kiri: $\\frac{x + 3 - 2(x - 1)}{x - 1} \\ge 0 \\implies \\frac{5 - x}{x - 1} \\ge 0$.',
        'Langkah 2 — Titik batasnya $x = 1$ (penyebut, terbuka) dan $x = 5$ (pembilang, tertutup). Uji $x = 2$ menghasilkan $\\frac{3}{1} > 0$, sedangkan $x = 0$ negatif dan $x = 6$ negatif.',
        'Langkah 3 — Diperoleh $1 < x \\le 5$, sehingga bilangan bulatnya adalah $2, 3, 4, 5$ ($4$ bilangan).',
      ],
      answer: '(C) $4$.',
      trapNote:
        'Dua pengecoh terkuatnya: (E) tak hingga jika nekat mengali silang ($x + 3 \\ge 2x - 2 \\implies x \\le 5$), dan (D) $5$ jika lupa bahwa $x = 1$ membuat penyebut bernilai nol.',
    },
  },
  {
    id: 'pk-inti-kuantitas-pq',
    subtest: 'PK',
    tier: 'inti',
    title: 'Strategi Perbandingan Kuantitas P vs Q',
    summary:
      'Perlu dibedakan sejak awal: format **Perbandingan Kuantitas ($P$ vs $Q$)** merupakan **pola latihan dan rekonstruksi populer**, bukan format tersendiri pada contoh resmi SNPMB 2026 (yang memakai PG 5 opsi, PG Kompleks, dan Isian Singkat). Meski demikian, pola ini sangat tajam melatih ketelitian domain PK.\n\nGunakan **tepat 4 opsi saling eksklusif (`A–D`)**. Cukup temukan **satu** angka uji yang membuat $P > Q$ dan **satu** angka uji lain yang membuat $P \\le Q$ untuk langsung memilih **(D)**.',
    keyFormulas: [
      '**4 opsi saling eksklusif:** A = $P > Q$; B = $Q > P$; C = $P = Q$; D = informasi yang diberikan tidak cukup',
      '**Set angka uji wajib:** coba $x \\in \\{-2, -1, -\\frac{1}{2}, 0, \\frac{1}{2}, 1, 2\\}$ selama masuk domain syarat soal (cek penyebut $\\neq 0$)',
      '**Uji selisih:** bandingkan $P - Q$ terhadap $0$; sederhanakan kedua kolom hanya dengan menambah/mengurangi suku sama atau membagi konstanta positif',
    ],
    commonTraps: [
      'Hanya menguji bilangan bulat positif ($x = 2$) atau negatif besar ($x = -2$), tetapi lupa pecahan murni $0 < x < 1$ dan pecahan negatif $-1 < x < 0$.',
      'Menganggap variabel di soal pasti bilangan bulat padahal hanya tertulis "bilangan real $x$".',
      'Membagi kedua kolom $P$ dan $Q$ dengan variabel yang tandanya bisa negatif atau nilainya bisa nol.',
    ],
    workedExample: {
      prompt:
        'Diketahui bilangan real $x$ memenuhi $x < 1$ dan $x \\neq 0$. Bandingkan $P = \\frac{1}{x}$ dan $Q = x$: (A) $P > Q$, (B) $Q > P$, (C) $P = Q$, (D) Informasi yang diberikan tidak cukup.',
      steps: [
        'Inti langkah: syarat $x < 1$ dengan $x \\neq 0$ mencakup tiga zona real: pecahan positif ($0 < x < 1$), pecahan negatif ($-1 < x < 0$), dan $x \\le -1$.',
        'Langkah 1 — Uji $x = \\frac{1}{2}$: $P = 2$ dan $Q = \\frac{1}{2}$, sehingga $P > Q$.',
        'Langkah 2 — Uji $x = -2$: $P = -\\frac{1}{2}$ dan $Q = -2$, masih $P > Q$.',
        'Langkah 3 — Uji pecahan negatif $x = -\\frac{1}{2}$: $P = -2$ dan $Q = -\\frac{1}{2}$, arah berbalik menjadi $Q > P$ (karena syarat $x \\neq 0$ hanya menolak nol).',
      ],
      answer: '(D) Informasi yang diberikan tidak cukup.',
      trapNote:
        'Opsi (A) adalah jebakan klasik: saat siswa hanya menguji $x = \\frac{1}{2}$ dan $x = -2$, keduanya memberi $P > Q$ sehingga terlihat pasti (A). Zona $-1 < x < 0$ langsung membalik hasil.',
    },
  },
  {
    id: 'pk-inti-kecukupan-data',
    subtest: 'PK',
    tier: 'inti',
    title: 'Strategi Kecukupan Data Pernyataan (1) & (2)',
    summary:
      'Seperti $P$ vs $Q$, format **Kecukupan Data (1) & (2)** juga termasuk **pola latihan dan rekonstruksi populer**, bukan format yang dipisahkan dalam panduan contoh resmi SNPMB 2026 — namun efektif menguji ketunggalan solusi.\n\nDisiplinkan urutan kerja **3 langkah ketat**: uji $(1)$ sendirian, **lupakan total** $(1)$ sebelum menguji $(2)$ sendirian, lalu gabungkan hanya jika keduanya gagal terpisah. Pada pertanyaan Ya/Tidak, jawaban "pasti Tidak" tetap berarti **cukup**.',
    keyFormulas: [
      '**5 opsi baku DS:** A = $(1)$ saja cukup; B = $(2)$ saja cukup; C = bersama-sama cukup; D = masing-masing cukup; E = bersama-sama tidak cukup',
      '**Kunci keunikan:** pernyataan cukup bila menghasilkan tepat **satu** nilai pasti atau **satu** kesimpulan Ya/Tidak yang konsisten di seluruh domain',
      '**Waspada persamaan ganda:** $x + y = 5$ dan $2x + 2y = 10$ hanya $1$ informasi independen',
    ],
    commonTraps: [
      'Secara tidak sadar membawa informasi dari pernyataan $(1)$ saat menguji pernyataan $(2)$ sendirian.',
      'Mengira $x^2 > 4$ otomatis berarti $x > 2$, padahal bilangan negatif $x < -2$ juga memenuhi kuadratnya.',
      'Menganggap jawaban "pasti Tidak" berarti pernyataan tidak cukup, padahal itu jawaban tunggal yang sah.',
    ],
    workedExample: {
      prompt:
        'Jika $x$ bilangan real, apakah $x > 0$? (1) $x^2 > 4$. (2) $x^3 > 8$. Putuskan kecukupannya: (A) $(1)$ saja cukup, (B) $(2)$ saja cukup, (C) Bersama-sama cukup, (D) Masing-masing cukup, (E) Keduanya tidak cukup.',
      steps: [
        'Inti jawaban: $(2)$ saja sudah memastikan $x > 2 > 0$, sedangkan $(1)$ masih meloloskan nilai negatif.',
        'Langkah 1 — Uji $(1)$ saja: $x^2 > 4$ dipenuhi $x = 3$ (Ya, $> 0$) maupun $x = -3$ (Tidak, $< 0$) $\\to$ tidak cukup.',
        'Langkah 2 — Lupakan $(1)$, uji $(2)$ saja: pangkat ganjil menjaga tanda, jadi $x^3 > 8 \\iff x > 2 \\implies$ pasti $x > 0$ $\\to$ cukup.',
      ],
      answer: '(B) $(2)$ saja cukup.',
      trapNote:
        'Opsi (D) memikat siswa yang lupa akar negatif pada $x^2 > 4$, sedangkan opsi (C) dipilih siswa yang mengira butuh syarat tanda dari gabungan $(1)$ dan $(2)$.',
    },
  },
];
