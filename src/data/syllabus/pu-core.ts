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
        'Klaim: "Program makan siang bergizi di Sekolah X meningkatkan nilai ujian matematika sebesar 15%." Pernyataan mana yang paling MEMPERLEMAH klaim tersebut? (1) Sekolah X baru merenovasi kantin. (2) Pada semester yang sama, Sekolah X mewajibkan les tambahan matematika 4 jam per minggu.',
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
    title: 'Modalitas Simpulan: Pasti Benar, Pasti Salah & Tidak Dapat Disimpulkan',
    summary:
      'Soal evaluasi simpulan di PU menuntut ketelitian membedakan batas deduktif: **pasti benar** wajib dijamin 100% secara logis oleh premis, **pasti salah** wajib bertentangan langsung ($p \\land \\neg p$) dengan premis, sedangkan klaim yang tidak didukung maupun tidak dibantah premis berstatus **tidak dapat disimpulkan**.\n\nPada pertanyaan induktif yang menanyakan simpulan **paling mungkin benar**, pilih inferensi yang paling dekat dengan bukti teks tanpa memprediksi masa depan di luar dasar premis.',
    keyFormulas: [
      '**Pasti benar:** wajib bernilai benar pada 100% kemungkinan skenario yang memenuhi premis',
      '**Pasti salah:** menghasilkan kontradiksi langsung ($p \\land \\neg p$) terhadap minimal satu pernyataan premis',
      '**Tidak dapat disimpulkan:** klaim di luar jangkauan premis (bisa benar atau salah), jangan dilabeli "pasti salah"',
    ],
    commonTraps: [
      'Menjawab "pasti salah" untuk klaim baru yang sebenarnya hanya tidak dibahas di premis (seharusnya tidak dapat disimpulkan).',
      'Memprediksi kejadian masa depan ("tahun depan pasti/cenderung naik") tanpa adanya premis tentang proyeksi masa depan.',
      'Menganggap data satu kelompok/kelas otomatis berlaku "pasti benar" untuk kelompok lain di luar premis.',
    ],
    workedExample: {
      prompt:
        'Premis: "Semua peserta pelatihan di Kelas A mengumpulkan proyek akhir. Sebagian peserta Kelas A menggunakan bahasa Python, dan tidak ada peserta Kelas A yang mengumpulkan proyek akhir terlambat." Klasifikasikan: (I) Sebagian peserta Kelas A menggunakan Python dan mengumpulkan proyek akhir tidak terlambat. (II) Ada peserta Kelas A yang tidak mengumpulkan proyek akhir. (III) Sebagian peserta di Kelas B juga menggunakan bahasa Python.',
      steps: [
        'Pernyataan (I) dijamin 100% oleh gabungan premis ("semua peserta Kelas A mengumpulkan proyek akhir tidak terlambat" dan "sebagian peserta Kelas A memakai Python"), sehingga **pasti benar**.',
        'Pernyataan (II) adalah ingkaran langsung dari premis pertama ("Semua peserta Kelas A mengumpulkan proyek akhir"), sehingga menghasilkan kontradiksi dan berstatus **pasti salah**.',
        'Pernyataan (III) membahas Kelas B yang sama sekali tidak disebut di premis (bisa benar, bisa salah), sehingga berstatus **tidak dapat disimpulkan** — bukan pasti salah.',
      ],
      answer: '(I) Pasti benar, (II) Pasti salah, (III) Tidak dapat disimpulkan.',
      trapNote: 'Jangan pernah melabeli informasi yang tidak disebut di premis (seperti Kelas B) sebagai "pasti salah"; syarat "pasti salah" adalah kontradiksi langsung dengan premis.',
    },
  },
];
