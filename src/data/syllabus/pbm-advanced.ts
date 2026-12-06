import type { SyllabusTopic } from '../../types/study';

export const PBM_ADVANCED_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'pbm-hots-konjungsi-tanda-baca',
    subtest: 'PBM',
    tier: 'hots',
    title: 'Konjungsi Intrakalimat vs Antarkalimat & Tanda Koma',
    summary:
      'Kesalahan paling halus di PBM adalah menukar konjungsi intrakalimat (penghubung di tengah kalimat) dengan konjungsi antarkalimat (di awal kalimat baru).\n\nTanda koma wajib hadir **sebelum** *tetapi*, *melainkan*, *sedangkan*, serta **setelah** konjungsi antarkalimat ("Oleh karena itu,", "Namun,", "Akan tetapi,"). Sebaliknya, **jangan** pasang koma sebelum *bahwa*, *karena*, atau *sehingga* di tengah kalimat.',
    keyFormulas: [
      '**Intrakalimat (tengah):** *tetapi*, *sedangkan*, *melainkan*, *sehingga*, *karena*, *meskipun*, *jika*',
      '**Antarkalimat (awal + koma):** "Namun,", "Akan tetapi,", "Oleh karena itu,", "Dengan demikian,", "Selain itu,"',
      '**Anak kalimat di depan:** jika "Jika/Karena/Meskipun ..." berada di awal kalimat, pisahkan dari induk kalimat dengan tanda koma',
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
        'Gabungkan perbaikan: tidak ada koma sebelum *bahwa/karena/sehingga*, dan koma wajib setelah konjungsi antarkalimat.',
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
      '**Kata gabung + imbuhan:** *berterima kasih* (pisah), *tanda tangani* (pisah), vs *menandatangani*, *menggarisbawahi* (serangkai)',
      '**Bentuk terikat:** *antarkota*, *pascapanen*, *nonformal*, *subbab* (serangkai); pakai tanda hubung sebelum kapital (*non-Indonesia*)',
      '**Pola serapan EYD V:** *-ty* $\\to$ *-tas* (*kualitas*, bukan *kwalitas*), *-ic* $\\to$ *-ik* (*teknik*), *ph* $\\to$ *f* (*fotografi*)',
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
