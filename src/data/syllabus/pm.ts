import type { SyllabusTopic } from '../../types/study';

export const PM_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'pm-fondasi-rasio-persen',
    subtest: 'PM',
    tier: 'fondasi',
    title: 'Terjemahan Soal Cerita: Rasio & Persentase',
    summary:
      'Langkah pertama di Penalaran Matematika adalah mengubah kalimat sehari-hari menjadi simbol. Kata "dari" berarti kali, "adalah" berarti sama dengan, dan "lebih besar $20\\%$" berarti dikali $1{,}2$.\n\nBedakan perbandingan **senilai** (makin banyak barang, makin mahal) dengan **berbalik nilai** (makin banyak pekerja, waktu pengerjaan makin singkat).',
    keyFormulas: [
      '**Perubahan persen:** $\\text{Nilai Akhir} = \\text{Nilai Awal} \\times (1 \\pm r)$',
      '**Diskon bertingkat:** diskon $a\\%$ lalu $b\\%$ menghasilkan faktor $(1 - a)(1 - b)$, bukan $1 - (a + b)$',
      '**Berbalik nilai:** $x_1 \\cdot y_1 = x_2 \\cdot y_2$ (contoh: jumlah pekerja $\\times$ lama hari = total beban kerja)',
    ],
    commonTraps: [
      'Menjumlahkan diskon bertingkat $20\\% + 30\\%$ menjadi $50\\%$; seharusnya bayar $0{,}8 \\times 0{,}7 = 0{,}56$ (diskon total $44\\%$).',
      'Menghitung persentase untung/rugi terhadap harga jual, padahal patokan standar selalu **harga beli**.',
      'Tertukar arah perbandingan saat pekerja berhenti di tengah jalan — selalu hitung sisa beban kerja lebih dulu.',
    ],
  },
  {
    id: 'pm-fondasi-statistika',
    subtest: 'PM',
    tier: 'fondasi',
    title: 'Statistika Deskriptif, Rata-rata & Grafik Data',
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
  },
  {
    id: 'pm-inti-barisan',
    subtest: 'PM',
    tier: 'inti',
    title: 'Barisan Aritmetika & Geometri Kontekstual',
    summary:
      'Kenali pola perubahan antarperiode: jika bertambah **konstan** tiap bulan/tahun (misal $+50$ unit), gunakan barisan aritmetika. Jika berubah dengan **rasio tetap** (misal tumbuh $10\\%$ atau membelah dua), gunakan barisan geometri.\n\nSelalu cek apakah soal menanyakan nilai **pada periode** ke-$n$ ($U_n$) atau **akumulasi total** selama $n$ periode ($S_n$).',
    keyFormulas: [
      '$$U_n = a + (n - 1)b, \\quad S_n = \\frac{n}{2}\\bigl(2a + (n - 1)b\\bigr) = \\frac{n}{2}(a + U_n)$$',
      '$$U_n = a \\cdot r^{n-1}, \\quad S_n = \\frac{a(r^n - 1)}{r - 1} \\; (r \\neq 1)$$',
      '**Deret geometri tak hingga konvergen:** $S_\\infty = \\frac{a}{1 - r}$ untuk $|r| < 1$ (contoh: lintasan bola memantul)',
    ],
    commonTraps: [
      'Salah menghitung banyak suku $n$: dari tahun $2020$ sampai $2025$ ada $2025 - 2020 + 1 = 6$ tahun, bukan $5$.',
      'Pada bola memantul vertikal, lupa bahwa setelah pantulan pertama setiap tinggi ditempuh **dua kali** (naik dan turun).',
      'Tertukar antara $U_n$ (produksi bulan ke-12) dan $S_n$ (total produksi sepanjang 12 bulan).',
    ],
  },
  {
    id: 'pm-inti-geometri-laju',
    subtest: 'PM',
    tier: 'inti',
    title: 'Geometri Terapan, Kecepatan & Debit Kerja',
    summary:
      'Banyak soal PM berlatar denah taman, tangki air, jadwal kereta, atau dua mesin yang bekerja bersamaan. Kuncinya adalah menyamakan satuan di awal (meter vs sentimeter, jam vs menit, liter vs $\\text{m}^3$).\n\nUntuk pekerjaan atau pengisian tangki bersama, jumlahkan **laju kerjanya** (bagian per jam), jangan pernah menjumlahkan waktunya.',
    keyFormulas: [
      '**Kecepatan rata-rata:** $\\bar{v} = \\frac{s_{\\text{total}}}{t_{\\text{total}}}$, untuk jarak pergi-pulang sama: $\\bar{v} = \\frac{2v_1 v_2}{v_1 + v_2}$',
      '**Laju kerja gabungan:** $\\frac{1}{t_{\\text{gab}}} = \\frac{1}{t_A} + \\frac{1}{t_B}$ (kurangi jika ada pipa kuras/bocor)',
      '**Konversi volume:** $1\\text{ liter} = 1\\text{ dm}^3 = 1000\\text{ cm}^3$ dan $1\\text{ m}^3 = 1000\\text{ liter}$',
    ],
    commonTraps: [
      'Menghitung kecepatan rata-rata pergi-pulang dengan $\\frac{v_1 + v_2}{2}$ padahal waktu tempuh pergi dan pulang berbeda.',
      'Lupa mengalikan faktor skala kuadrat ($k^2$) saat menghitung luas atau kubik ($k^3$) saat menghitung volume.',
      'Pada soal berpapasan dengan jam berangkat berbeda, lupa menghitung jarak yang sudah ditempuh kendaraan pertama sebelum kendaraan kedua jalan.',
    ],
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
  },
];
