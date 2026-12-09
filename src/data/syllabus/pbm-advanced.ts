import type { SyllabusTopic } from '../../types/study';

export const PBM_ADVANCED_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'pbm-inti-gabung-variasi-kalimat',
    subtest: 'PBM',
    tier: 'inti',
    title: 'Penataan Gagasan: Penggabungan & Pemvariasian Kalimat',
    summary:
      'Soal penggabungan meminta dua kalimat pendek disatukan **tanpa mengubah relasi logis dan makna**. Soal pemvariasian meminta kalimat disusun ulang (anak kalimat dipindah ke depan, bentuk aktif-pasif, keterangan dimajukan) tanpa mengubah pelaku, sebab-akibat, atau cakupan.\n\nLangkahnya: tentukan relasi (sebab-akibat, pertentangan, syarat, tujuan, waktu), pilih konjungsi yang sesuai, lesapkan subjek yang sama, lalu atur koma berdasarkan **urutan klausa** menurut EYD V.',
    keyFormulas: [
      '**Peta relasi:** sebab-akibat (*karena, sebab, sehingga*), pertentangan (*tetapi, sedangkan*), syarat (*jika, apabila*), tujuan (*agar, supaya*), waktu (*setelah, sebelum, ketika*)',
      '**Gabung hemat:** dua kalimat berpelaku sama $\\to$ satu subjek, dua predikat ("Rani membaca laporan, lalu menyusun rangkuman"), bukan mengulang subjek atau pronomina',
      '**Koma urutan klausa (EYD V):** anak kalimat di depan induk kalimat $\\to$ koma sesudahnya; anak kalimat di belakang induk kalimat $\\to$ tanpa koma',
      '**Variasi sah:** pemindahan anak kalimat atau keterangan, pasif-aktif; makna, pelaku, dan relasi logis tetap sama',
    ],
    commonTraps: [
      'Memakai konjungsi yang salah relasi (*sehingga* untuk tujuan, *karena* untuk akibat) sehingga sebab dan akibat tertukar.',
      'Menyisakan subjek ganda atau pronomina yang tidak perlu setelah penggabungan.',
      'Memberi koma sebelum anak kalimat yang berada di belakang induk kalimat, atau lupa koma ketika anak kalimat di depan.',
      'Variasi pasif yang menghilangkan pelaku penting atau memindahkan fokus makna.',
    ],
    workedExample: {
      prompt:
        'Gabungkan menjadi satu kalimat efektif tanpa mengubah makna: (1) Drainase di lingkungan itu tersumbat sampah. (2) Banjir merendam permukiman warga.',
      steps: [
        'Langkah 1 — Tentukan relasi: (1) penyebab, (2) akibat.',
        'Langkah 2 — Pilih konjungsi penanda sebab: *karena*. Subjek kedua kalimat berbeda sehingga tidak ada yang dilesapkan.',
        'Langkah 3 — Susunan induk di depan: "Banjir merendam permukiman warga karena drainase di lingkungan itu tersumbat sampah." (anak kalimat di belakang, tanpa koma).',
        'Langkah 4 — Susunan anak kalimat di depan: "Karena drainase di lingkungan itu tersumbat sampah, banjir merendam permukiman warga." (dengan koma sesudah anak kalimat).',
      ],
      answer: 'Banjir merendam permukiman warga karena drainase di lingkungan itu tersumbat sampah. (Variasi sah: Karena drainase di lingkungan itu tersumbat sampah, banjir merendam permukiman warga.)',
      trapNote: 'Dua pengecoh paling licin: "Banjir merendam permukiman warga, karena drainase ..." (koma sebelum anak kalimat di belakang induk) dan "Karena banjir merendam permukiman warga, drainase tersumbat sampah" (sebab-akibat terbalik).',
    },
  },
  {
    id: 'pbm-hots-konjungsi-tanda-baca',
    subtest: 'PBM',
    tier: 'hots',
    title: 'Konjungsi Intrakalimat vs Antarkalimat & Tanda Koma',
    summary:
      'Kesalahan paling halus di PBM adalah menukar konjungsi intrakalimat (penghubung di dalam satu kalimat) dengan konjungsi antarkalimat (di awal kalimat baru), serta keliru menempatkan tanda koma.\n\nSesuai EYD Edisi V, tanda koma wajib hadir **sebelum** konjungsi pertentangan (*tetapi*, *melainkan*, *sedangkan*) serta **setelah** konjungsi antarkalimat ("Oleh karena itu,", "Namun,", "Akan tetapi,"). Untuk konjungsi subordinatif (*karena*, *sehingga*, *meskipun*, *jika*), ikuti **urutan klausa**: anak kalimat di depan induk kalimat **dipisahkan koma**; anak kalimat di belakang induk kalimat **tanpa koma**.',
    keyFormulas: [
      '**Intrakalimat (tengah):** *tetapi*, *sedangkan*, *melainkan*, *sehingga*, *karena*, *meskipun*, *jika*',
      '**Antarkalimat (awal + koma):** "Namun,", "Akan tetapi,", "Oleh karena itu,", "Dengan demikian,", "Selain itu,"',
      '**Urutan klausa subordinatif (EYD V):** Anak kalimat di depan + koma (*"Jika hujan reda, kita berangkat"*); anak kalimat di belakang tanpa koma (*"Kita berangkat jika hujan reda"*, *"Jalan licin sehingga laju melambat"*)',
    ],
    commonTraps: [
      'Memakai *Sedangkan* atau *Sehingga* di awal kalimat baru untuk menggantikan konjungsi antarkalimat.',
      'Memakai *Namun* di tengah kalimat menggantikan *tetapi*, atau lupa memberi tanda koma tepat setelah *Namun*.',
      'Memasang tanda koma di depan *bahwa* atau *agar*, atau lupa tanda koma sebelum *dan* pada perincian tiga unsur atau lebih ("A, B, dan C").',
    ],
    workedExample: {
      prompt:
        'Perbaiki konjungsi dan tanda baca pada kalimat: "Hujan turun deras, namun peserta tetap bersemangat. Sehingga lomba berjalan lancar."',
      steps: [
        'Kata *namun* adalah konjungsi antarkalimat — di tengah kalimat wajib diganti menjadi **tetapi** (tetap didahului koma).',
        'Kata *sehingga* adalah konjungsi intrakalimat — tidak boleh mengawali kalimat baru; ganti dengan **Oleh karena itu,** atau **Akibatnya,** diikuti koma.',
        'Terapkan aturan urutan klausa EYD V: koma hadir sebelum *tetapi* dan setelah *Oleh karena itu,* (sedangkan anak kalimat subordinatif di belakang induk kalimat tidak dipisahkan koma).',
      ],
      answer: 'Hujan turun deras, tetapi peserta tetap bersemangat. Oleh karena itu, lomba berjalan lancar.',
      trapNote: 'Ingat pasangan baku: *..., tetapi ...* (tengah) vs *Namun, ...* (awal kalimat baru).',
    },
  },
  {
    id: 'pbm-hots-kata-gabung-serapan',
    subtest: 'PBM',
    tier: 'hots',
    title: 'Perbaikan Gagasan: Kata Mubazir, Kata Gabung & Kata Serapan Baku',
    summary:
      'Pilar ketiga SNPMB PBM adalah **perbaikan gagasan** tingkat lanjut: penulisan **kata gabung** (gabungan kata + imbuhan dan bentuk terikat), transliterasi **kata serapan** sesuai EYD V, serta penghapusan **kata mubazir** yang membuat kalimat bertele-tele.\n\nAturan emas kata gabung: jika hanya mendapat awalan **atau** akhiran saja, tulis **terpisah** (*bertanggung jawab*); jika mendapat awalan **dan** akhiran sekaligus (konfiks), tulis **serangkai** (*pertanggungjawaban*).',
    keyFormulas: [
      '**Kata gabung + imbuhan:** *berterima kasih*, *bertanda tangan* (pisah) vs *menandatangani*, *menggarisbawahi* (serangkai)',
      '**Bentuk terikat:** *antarkota*, *pascapanen*, *nonformal*, *subbab* (serangkai); pakai tanda hubung sebelum kapital (*non-Indonesia*)',
      '**Adaptasi serapan umum:** pola seperti *-ty*/*-teit* $\\to$ *-tas* (*kualitas*, *universitas*), *-ic* $\\to$ *-ik* (*teknik*), dan *ph* $\\to$ *f* (*fotografi*) adalah contoh adaptasi umum pada sebagian kata serapan — bukan rumus otomatis (bandingkan *penalti*, *properti*), sehingga bentuk bakunya tetap diverifikasi di KBBI/EYD V',
    ],
    commonTraps: [
      'Menulis *terima kasih* atau *tanggung jawab* serangkai meski tanpa konfiks, atau menulis *antar kota* terpisah padahal *antar-* adalah bentuk terikat.',
      'Menulis bentuk serapan setengah asing seperti *analisa* (baku: *analisis*), *diagnosa* (baku: *diagnosis*), *hipotesa* (baku: *hipotesis*).',
      'Membiarkan kata mubazir tersembunyi seperti "sejak dari", "demi untuk", "daftar nama-nama", atau "maju ke depan".',
    ],
    workedExample: {
      prompt:
        'Perbaiki penulisan kata gabung, serapan, dan kehematan pada kalimat: "Ketua panitia menggaris bawahi hasil analisa pasca pandemi demi untuk kemajuan tim."',
      steps: [
        'Kata gabung *garis bawah* mendapat konfiks *me-...-i* sehingga wajib ditulis serangkai: **menggarisbawahi**.',
        'Kata serapan *analisa* tidak baku, bentuk bakunya **analisis**; bentuk terikat *pasca-* ditulis serangkai: **pascapandemi**.',
        'Frasa *demi untuk* bersifat mubazir (pleonasme), cukup gunakan **demi** atau **untuk** saja.',
      ],
      answer: 'Ketua panitia menggarisbawahi hasil analisis pascapandemi untuk kemajuan tim.',
      trapNote: 'Hafalkan kata gabung yang memang sudah padu sejak awal (*olahraga*, *kacamata*, *kerjasama* $\\to$ salah, yang baku *kerja sama* dipisah!).',
    },
  },
];
