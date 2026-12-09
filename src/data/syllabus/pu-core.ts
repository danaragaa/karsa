import type { SyllabusTopic } from '../../types/study';

export const PU_CORE_TOPICS: readonly SyllabusTopic[] = [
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
    workedExample: {
      prompt:
        'Tentukan pernyataan yang ekuivalen dengan: "Jika semua peserta mematuhi aturan, maka ujian berjalan tertib."',
      steps: [
        'Misalkan $p$: semua peserta mematuhi aturan, dan $q$: ujian berjalan tertib. Bentuknya $p \\implies q$.',
        'Gunakan hukum kontraposisi: $p \\implies q \\equiv \\neg q \\implies \\neg p$.',
        'Negasi dari "semua peserta mematuhi aturan" adalah "ada peserta yang tidak mematuhi aturan" (bukan "semua tidak mematuhi").',
      ],
      answer: 'Jika ujian tidak berjalan tertib, maka ada peserta yang tidak mematuhi aturan.',
      trapNote: 'Jangan pilih opsi invers "Jika ada peserta tidak patuh, maka ujian tidak tertib".',
    },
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
    workedExample: {
      prompt:
        'Premis 1: Jika curah hujan tinggi, sungai meluap. Premis 2: Jika sungai meluap, jalur utama ditutup. Premis 3: Jalur utama tetap dibuka hari ini. Simpulan yang sah adalah?',
      steps: [
        'Tulis rantai silogisme dari Premis 1 dan 2: $p \\implies q$ dan $q \\implies r$, sehingga $p \\implies r$.',
        'Premis 3 menyatakan jalur utama tetap dibuka ($\\neg r$).',
        'Terapkan Modus Tollens pada $(p \\implies r) \\land \\neg r$, menghasilkan $\\neg p$.',
      ],
      answer: 'Curah hujan hari ini tidak tinggi (dan sungai tidak meluap).',
      trapNote: 'Bila Premis 3 justru menyatakan "jalur utama ditutup" ($r$), curah hujan tinggi tidak bisa dipastikan.',
    },
  },
  {
    id: 'pu-inti-induktif-argumen',
    subtest: 'PU',
    tier: 'inti',
    title: 'Memperkuat vs Memperlemah Argumen & Tabel',
    summary:
      'Dalam evaluasi penalaran induktif PU, banyak soal berbentuk analisis argumen dan tabel pilihan ganda kompleks (Memperkuat / Memperlemah / Tidak Relevan).\n\nBedah dulu **klaim utama** penulis (sering berupa sebab $\\to$ akibat). Pernyataan yang **memperkuat** memberi bukti tambahan atau menyingkirkan faktor lain; pernyataan yang **memperlemah** menunjukkan penyebab alternatif atau kasus tandingan.',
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
    workedExample: {
      prompt:
        'Klaim: "Program makan siang bergizi di Sekolah X (data fiktif) meningkatkan nilai ujian matematika sebesar 15%." Pernyataan mana yang paling MEMPERLEMAH klaim tersebut? (1) Sekolah X baru merenovasi kantin. (2) Pada semester yang sama, Sekolah X mewajibkan les tambahan matematika 4 jam per minggu.',
      steps: [
        'Identifikasi hubungan sebab-akibat klaim: program makan siang ($X$) menyebabkan kenaikan nilai matematika ($Y$).',
        'Pernyataan (1) soal renovasi kantin tidak menjelaskan perubahan nilai ujian sehingga tidak relevan.',
        'Pernyataan (2) menghadirkan penyebab alternatif kuat ($Z$: les tambahan) yang bisa menjelaskan kenaikan nilai tanpa program makan siang.',
      ],
      answer: 'Pernyataan (2) memperlemah klaim; pernyataan (1) tidak relevan.',
      trapNote: 'Memperlemah tidak harus membantah $X$ secara langsung — cukup tunjukkan faktor lain $Z$ yang lebih mungkin memicu $Y$.',
    },
  },
  {
    id: 'pu-inti-modalitas-simpulan',
    subtest: 'PU',
    tier: 'inti',
    title: 'Uji Batas Logis: Pasti Benar, Pasti Salah & Tidak Dapat Disimpulkan',
    summary:
      'Label simpulan di PU adalah skala daya dukung premis, bukan selera. **Pasti benar** = benar di *semua* kemungkinan yang memenuhi premis. **Pasti salah** = salah di semua kemungkinan itu (bertabrakan langsung dengan premis). **Tidak dapat disimpulkan** = ada kemungkinan yang memenuhi premis dan membuat klaim benar, *sekaligus* ada yang membuatnya salah. Label **paling mungkin benar** hanya muncul pada soal induktif ("paling mungkin", "paling didukung") dan dibahas di topik berikutnya.\n\nSatu pertanyaan menentukan semuanya: *adakah satu skenario yang memenuhi SEMUA premis tetapi membuat klaim ini salah?* Ada $\\to$ bukan pasti benar. Tidak ada $\\to$ pasti benar.',
    keyFormulas: [
      '**Uji skenario tandingan:** coba bangun 1 skenario yang memenuhi semua premis tetapi membuat klaim salah. Berhasil $\\to$ bukan pasti benar; gagal $\\to$ pasti benar',
      '**Uji skenario pendukung:** coba bangun 1 skenario yang memenuhi semua premis dan membuat klaim benar. Gagal $\\to$ pasti salah; keduanya berhasil $\\to$ tidak dapat disimpulkan',
      '**Kuantor jujur:** *semua, tidak ada, hanya, selalu* menuntut jaminan 100%; *sebagian, ada, cenderung* tidak pernah boleh dinaikkan menjadi *semua*',
      '**Urutan eliminasi cepat:** (1) ada entitas/waktu/kelompok baru yang tidak disebut premis? (2) kuantor dinaikkan? (3) arah implikasi dibalik? (4) baru cek kontradiksi langsung',
    ],
    commonTraps: [
      'Melabeli klaim "pasti salah" hanya karena gagal membuktikannya benar; gagal membuktikan benar belum berarti terbukti salah (itu wilayah tidak dapat disimpulkan).',
      'Terkecoh klaim yang terdengar masuk akal karena cocok dengan pengetahuan umum, padahal premis tidak menjaminnya (affirming the consequent atau denying the antecedent).',
      'Menaikkan "sebagian" menjadi "semua", atau membaca "ada" sebagai "hanya", sehingga klaim yang sebenarnya hanya mungkin dianggap pasti.',
      'Menganggap klaim tentang kelompok/waktu yang tidak disebut premis (kelas lain, tahun depan) otomatis pasti salah atau pasti benar.',
    ],
    workedExample: {
      prompt:
        'Premis: "Semua kurir toko Mekar memakai helm. Sebagian kurir toko Mekar bertugas di wilayah utara. Tidak ada kurir yang bertugas di wilayah utara tanpa kartu identitas. Tika, seorang pegawai toko Mekar, memakai helm." Beri label: (I) Ada kurir toko Mekar di wilayah utara yang memakai helm dan membawa kartu identitas. (II) Ada kurir toko Mekar yang tidak memakai helm. (III) Tika adalah kurir toko Mekar.',
      steps: [
        'Langkah 1 — Terjemahkan premis: kurir $\\to$ helm; sebagian kurir ada di utara; kurir di utara $\\to$ punya kartu; Tika pegawai dan berhelm.',
        'Langkah 2 — (I): ambil kurir di utara (premis 2 menjamin ada). Ia berhelm (semua kurir berhelm) dan berkartu (premis 3). Skenario tandingan mustahil $\\to$ **pasti benar**.',
        'Langkah 3 — (II): ingkaran langsung dari "Semua kurir berhelm". Skenario pendukung mustahil $\\to$ **pasti salah**.',
        'Langkah 4 — (III): bangun dua dunia. Dunia 1: Tika kurir (berhelm, sesuai aturan). Dunia 2: Tika kasir yang kebetulan berhelm. Keduanya memenuhi premis $\\to$ **tidak dapat disimpulkan**.',
        'Langkah 5 — Label "paling mungkin benar" tidak dipakai di sini karena soal ini deduktif: semua klaim bisa diputuskan lewat dua uji skenario.',
      ],
      answer: '(I) Pasti benar, (II) Pasti salah, (III) Tidak dapat disimpulkan.',
      trapNote:
        'Opsi (III) paling menjebak: "pegawai berhelm" terdengar mengarah ke "kurir". Padahal helm adalah syarat bagi kurir, bukan ciri khas kurir ($p \\implies q$ tidak sama dengan $q \\implies p$). Orang yang gagal membuktikan (III) benar sering langsung melabelinya pasti salah; keduanya sama-sama keliru.',
    },
  },
  {
    id: 'pu-inti-simpulan-paling-mungkin',
    subtest: 'PU',
    tier: 'inti',
    title: 'Simpulan Paling Mungkin Benar & Bedah Opsi Pengecoh',
    summary:
      'Pada soal induktif, tidak ada opsi yang dijamin 100%. Pemenangnya adalah opsi dengan **kekuatan klaim setara kekuatan bukti**: tidak lebih berani dari data, tidak keluar dari cakupan data.\n\nSebagian besar pengecoh punya wajah yang bisa dikenali: kuantor terlalu kuat, lompat kelompok atau waktu, menyulap korelasi jadi sebab-akibat, atau benar menurut pengetahuan umum tetapi tidak ada di teks.',
    keyFormulas: [
      '**Skala kekuatan klaim:** *ada/sebagian/cenderung* < *mayoritas* < *semua/selalu/satu-satunya*. Opsi benar tidak boleh berada di atas skala bukti',
      '**Cek CWKS pada tiap opsi:** **C**akupan kelompok sama? **W**aktu sama (tidak memprediksi)? **K**ausalitas diklaim tanpa bukti? **S**umber dari teks, bukan dari ingatan?',
      '**Dua soal berbeda:** "pasti benar" menuntut jaminan; "paling mungkin benar" menuntut dukungan terkuat dibanding opsi lain, bukan jaminan',
    ],
    commonTraps: [
      'Memilih opsi paling "menarik" yang menambahkan mekanisme sebab-akibat, padahal data hanya menunjukkan hubungan/korelasi.',
      'Menggeneralisasi hasil sampel ke kelompok yang tidak disurvei (cabang lain, kota lain).',
      'Menolak opsi yang benar dan hati-hati ("cenderung") hanya karena terlihat kurang tegas dibanding opsi berkuantor "semua".',
    ],
    workedExample: {
      prompt:
        'Data Simulasi: Survei kecil di cabang pusat sebuah perpustakaan kota mencatat 120 pelanggan. Sebanyak 90 orang meminjam buku fiksi, dan 63 dari 90 peminjam fiksi itu juga meminjam buku nonfiksi. Simpulan yang PALING MUNGKIN benar? (A) Semua pelanggan perpustakaan kota menyukai fiksi. (B) Bulan depan peminjam fiksi akan bertambah. (C) Peminjam fiksi dalam survei ini cenderung meminjam lebih dari satu jenis buku. (D) Membaca fiksi membuat orang tertarik pada nonfiksi. (E) Pelanggan cabang lain punya pola pinjam yang sama.',
      steps: [
        'Langkah 1 — Hitung bukti: $63 / 90 = 0{,}7$, jadi 7 dari 10 peminjam fiksi dalam survei juga meminjam nonfiksi.',
        'Langkah 2 — Tentukan kekuatan bukti: "mayoritas, dalam sampel ini" — kuat, tetapi terbatas pada cabang pusat.',
        'Langkah 3 — Saring dengan CWKS: (A) cakupan jebol ("semua pelanggan"); (B) waktu jebol (prediksi); (D) kausalitas tanpa bukti; (E) cakupan jebol ke cabang lain.',
        'Langkah 4 — (C) lolos keempat uji: kuantor lunak ("cenderung"), cakupan terbatas pada peminjam fiksi di survei, dan didukung angka.',
      ],
      answer: '(C).',
      trapNote:
        'Opsi (D) paling menjebak karena angka 7 dari 10 memang terlihat mendukung. Padahal data hanya memperlihatkan dua kebiasaan muncul bersamaan; arah dan mekanisme "membuat tertarik" tidak pernah diukur.',
    },
  },
];
