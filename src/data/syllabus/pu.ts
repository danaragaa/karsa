import type { SyllabusTopic } from '../../types/study';

export const PU_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'pu-fondasi-implikasi',
    subtest: 'PU',
    tier: 'fondasi',
    title: 'Logika Proposisi, Implikasi & Negasi Kuantor',
    summary:
      'Mulai dari aturan emas logika formal: pernyataan "Jika $p$, maka $q$" ($p \\implies q$) **hanya bernilai salah** ketika sebab $p$ terjadi tetapi akibat $q$ tidak terjadi.\n\nJika soal meminta pernyataan yang **ekuivalen (setara)**, gunakan kontraposisi atau bentuk disjungsi. Jika soal meminta **ingkaran (negasi)**, perhatikan kuantor "Semua" vs "Ada/Sebagian".',
    keyFormulas: [
      '**Ekuivalensi implikasi:** $p \\implies q \\equiv \\neg q \\implies \\neg p \\equiv \\neg p \\lor q$',
      '**Negasi implikasi:** $\\neg(p \\implies q) \\equiv p \\land \\neg q$ (bukan implikasi lagi!)',
      '**Negasi kuantor:** $\\neg(\\text{Semua } A \\text{ adalah } B) \\equiv \\text{Ada } A \\text{ yang bukan } B$',
    ],
    commonTraps: [
      'Mengira negasi dari "Semua siswa rajin" adalah "Semua siswa tidak rajin"; yang benar cukup "Ada/Sebagian siswa tidak rajin".',
      'Mengira $p \\implies q$ setara dengan kebalikannya ($q \\implies p$) atau inversnya ($\\neg p \\implies \\neg q$).',
      'Salah mengartikan kata "hanya jika" atau "syarat perlu": "$p$ hanya jika $q$" ditulis $p \\implies q$, bukan $q \\implies p$.',
    ],
  },
  {
    id: 'pu-inti-silogisme',
    subtest: 'PU',
    tier: 'inti',
    title: 'Modus Ponens, Modus Tollens & Silogisme',
    summary:
      'Tiga pola penarikan kesimpulan sah wajib dikuasai di luar kepala. Ubah kalimat panjang di soal menjadi simbol singkat ($p, q, r$) agar struktur sebab-akibatnya langsung terlihat.\n\nPerhatikan kata penghubung setara "jika" seperti **apabila, bila, setiap kali**, serta premis berkuantor sebagian ("Sebagian $A$ adalah $B$") yang tidak boleh ditarik menjadi kesimpulan "Semua".',
    keyFormulas: [
      '**Modus Ponens:** $(p \\implies q) \\land p \\vdash q$',
      '**Modus Tollens:** $(p \\implies q) \\land \\neg q \\vdash \\neg p$',
      '**Silogisme rantai:** $(p \\implies q) \\land (q \\implies r) \\vdash (p \\implies r)$',
    ],
    commonTraps: [
      'Jebakan *affirming the consequent*: diketahui $p \\implies q$ dan $q$ terjadi, lalu menyimpulkan $p$ pasti terjadi (salah — tidak dapat disimpulkan).',
      'Jebakan *denying the antecedent*: diketahui $p \\implies q$ dan $\\neg p$ terjadi, lalu menyimpulkan $\\neg q$ (salah).',
      'Menggabungkan premis "Semua $A$ adalah $B$" dan "Sebagian $B$ adalah $C$" menjadi "Sebagian $A$ adalah $C$" — tidak sah karena irisan bisa di luar $A$.',
    ],
  },
  {
    id: 'pu-inti-induktif-argumen',
    subtest: 'PU',
    tier: 'inti',
    title: 'Memperkuat vs Memperlemah Argumen & Tabel',
    summary:
      'Di UTBK terbaru, banyak soal PU berbentuk evaluasi argumen dan tabel pilihan ganda kompleks (Memperkuat / Memperlemah / Tidak Relevan).\n\nBedah dulu **klaim utama** penulis (sering berupa sebab $\\to$ akibat). Pernyataan yang **memperkuat** memberi bukti tambahan atau menyingkirkan faktor lain; pernyataan yang **memperlemah** menunjukkan penyebab alternatif atau kasus tandingan.',
    keyFormulas: [
      '**Pola klaim:** $\\text{Sebab } X \\to \\text{Akibat } Y$ (uji apakah hubungan benar kausalitas atau sekadar korelasi)',
      '**Cara memperlemah:** tunjukkan $X$ terjadi tapi $Y$ tidak terjadi, atau $Y$ muncul karena faktor lain $Z$',
      '**Aturan batas teks:** nilai kebenaran 100% bergantung pada informasi teks, bukan asumsi pribadi di luar bacaan',
    ],
    commonTraps: [
      'Memilih pernyataan yang benar menurut pengetahuan umum sehari-hari, padahal tidak dibahas atau bertentangan dengan data teks.',
      'Menganggap pernyataan yang hanya mengulang definisi topik sebagai pernyataan yang "memperkuat" argumen.',
      'Tertukar antara "pasti salah" dan "tidak dapat disimpulkan" pada pernyataan yang tidak disebut di teks.',
    ],
  },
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
  },
];
