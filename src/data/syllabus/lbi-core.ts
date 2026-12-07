import type { SyllabusTopic } from '../../types/study';

export const LBI_CORE_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'lbi-fondasi-ide-pokok',
    subtest: 'LBI',
    tier: 'fondasi',
    title: 'Gagasan Utama, Pernyataan Sesuai & Scanning',
    summary:
      'Bacaan LBI panjang dan menyita waktu jika dibaca kata per kata dari awal. Baca **pertanyaannya lebih dulu**, tandai kata kunci spesifik (angka, nama lembaga, istilah khusus), lalu pindai (*scanning*) paragraf yang memuat kata kunci tersebut.\n\nGagasan utama mencakup keseluruhan isi bacaan/paragraf: tidak terlalu sempit (hanya detail 1 kalimat) dan tidak terlalu luas (melebar keluar topik teks).',
    keyFormulas: [
      '**Alur cepat LBI:** baca soal $\\to$ cari kata kunci di teks $\\to$ baca 1 kalimat sebelum & sesudah kata kunci',
      '**Rumus gagasan utama:** $\\text{Topik yang dibahas} + \\text{Sudut pandang/pesan utama penulis}$',
      '**Uji pernyataan sesuai:** cocokkan detail kuantitas ("sebagian", "meningkat", "hanya") secara persis dengan teks',
    ],
    commonTraps: [
      'Memilih opsi yang kata-katanya persis sama dengan teks, tetapi salah satu kata kuncinya dibalik ("meningkat" diubah jadi "menurun", atau "sebagian" jadi "seluruh").',
      'Memilih kalimat detail pendukung sebagai gagasan utama seluruh bacaan.',
      'Menghabiskan lebih dari 2 menit membaca seluruh teks sebelum tahu apa yang ditanyakan soal.',
    ],
    workedExample: {
      prompt:
        'Paragraf: "Sebagian besar petani kopi di Dataran Tinggi Gayo kini beralih ke teknik jemur rumah kaca. Cara ini memangkas waktu pengeringan dari 14 hari menjadi 7 hari sekaligus menjaga kadar air tetap stabil saat hujan." Gagasan utama paragraf tersebut adalah?',
      steps: [
        'Temukan topik yang dibahas di kedua kalimat: peralihan petani kopi Gayo ke teknik jemur rumah kaca.',
        'Kalimat kedua hanya merinci manfaat (waktu 14 $\\to$ 7 hari dan stabilitas kadar air) sebagai kalimat penjelas.',
        'Satukan topik + pesan inti: penerapan teknik jemur rumah kaca oleh petani kopi Gayo beserta keunggulannya.',
      ],
      answer: 'Peralihan petani kopi Gayo ke teknik pengeringan rumah kaca yang lebih cepat dan stabil.',
      trapNote: 'Jangan pilih opsi yang terlalu sempit seperti "Kadar air kopi Gayo saat hujan" karena itu hanya sebagian kecil detail.',
    },
  },
  {
    id: 'lbi-inti-inferensi-opini',
    subtest: 'LBI',
    tier: 'inti',
    title: 'Fakta vs Opini, Inferensi & Evaluasi Tabel',
    summary:
      'Bedakan **fakta** (dapat diverifikasi: angka, tanggal, kutipan peristiwa) dari **opini** (penilaian, saran, prediksi: "seharusnya", "diperkirakan", "paling efektif").\n\nUntuk soal **inferensi** (kesimpulan tersirat), jawaban tidak tertulis eksplisit tetapi wajib merupakan konsekuensi logis langsung dari 2 kalimat atau lebih di teks — jangan melompat terlalu jauh.',
    keyFormulas: [
      '**Ciri fakta:** objektif, terukur, merujuk data/kejadian nyata yang sudah terjadi',
      '**Ciri opini:** subjektif, memuat kata sikap/modalitas ("harus", "mungkin", "lebih baik", "dinilai")',
      '**Validasi inferensi:** tarik garis bukti eksplisit di teks; jika butuh asumsi tambahan di luar teks, coret opsi itu',
    ],
    commonTraps: [
      'Menganggap pernyataan opini seorang pakar yang dikutip di teks sebagai fakta mentah (kutipannya fakta bahwa ia berkata demikian, isinya tetap opini).',
      'Pada soal tabel Benar/Salah, terburu-buru mencentang "Benar" karena kalimat terdengar masuk akal padahal tidak didukung teks.',
      'Menarik kesimpulan ekstrem ("pasti gagal", "satu-satunya cara") dari premis teks yang moderat ("berpotensi", "salah satu faktor").',
    ],
    workedExample: {
      prompt:
        'Teks ilustrasi latihan (Data Simulasi): "Berdasarkan data simulasi survei mobilitas perkotaan, 72% perjalanan komuter di Kota X menggunakan kendaraan pribadi. Menurut pengamat transportasi, tarif parkir progresif merupakan langkah paling efektif untuk mendorong warga beralih ke kereta." Mana yang fakta (dalam konteks teks) dan mana yang opini?',
      steps: [
        'Kalimat pertama memuat angka terukur hasil pencatatan survei pada data simulasi teks (72% perjalanan komuter di Kota X) yang bersifat objektif $\\to$ **Fakta**.',
        'Kalimat kedua memuat kata penilaian subjektif ("paling efektif") dan rekomendasi kebijakan $\\to$ **Opini**.',
        'Kesimpulan tersirat (inferensi) yang aman sesuai data simulasi teks: mayoritas komuter di Kota X belum menggunakan transportasi umum.',
      ],
      answer: 'Kalimat 1 = Fakta (sesuai data simulasi teks); Kalimat 2 = Opini pengamat.',
      trapNote: 'Kehadiran kata "menurut pengamat" adalah penanda kuat bahwa isi pernyataannya berupa opini, bukan fakta objektif.',
    },
  },
  {
    id: 'lbi-inti-parafrasa-konsep',
    subtest: 'LBI',
    tier: 'inti',
    title: 'Menyatakan Ulang Gagasan, Perbedaan Konsep & Fungsi Konjungsi',
    summary:
      'Soal LBI modern kerap meminta **menyatakan ulang gagasan** kalimat panjang dengan kata berbeda, membedakan **dua konsep berdekatan** yang dikontraskan di teks, serta menilai **fungsi konjungsi** dalam alur argumen.\n\nPada parafrasa, jaga 3 unsur tetap utuh: subjek pelaku, relasi logis (sebab-akibat vs pertentangan), dan batasan kuantitas.',
    keyFormulas: [
      '**Uji parafrasa:** bandingkan relasi logis kalimat asli vs opsi (jangan sampai *meskipun* berubah jadi *karena*)',
      '**Peta beda konsep:** buat 2 kolom cepat untuk konsep $A$ vs $B$ berdasarkan kata kontras (*sedangkan*, *berbeda dengan*, *sebaliknya*)',
      '**Fungsi konjungsi:** *padahal/namun* (kontras), *bahkan* (penguatan), *yakni/yaitu* (perincian), *alhasil* (akibat)',
    ],
    commonTraps: [
      'Memilih parafrasa yang menyalin kata persis dari teks tetapi membalik posisi sebab dan akibat.',
      'Mencampuradukkan ciri konsep $A$ dan konsep $B$ karena keduanya muncul dalam satu paragraf.',
      'Mengabaikan fungsi konjungsi *bahkan* yang menandakan peningkatan intensitas, bukan sekadar penambahan setara.',
    ],
    workedExample: {
      prompt:
        'Teks: "Berbeda dengan *cuaca* yang menggambarkan kondisi atmosfer jangka pendek di wilayah sempit, *iklim* merujuk pada pola rata-rata atmosfer selama minimal 30 tahun. Oleh karena itu, satu pekan hujan deras tidak serta-merta menandakan perubahan iklim." Apa perbedaan utama kedua konsep dan fungsi konjungsi "Oleh karena itu"?',
      steps: [
        'Kata kontras "Berbeda dengan" memisahkan dua parameter: **cuaca** = jangka pendek & lokal, **iklim** = pola jangka panjang ($\\ge 30$ tahun).',
        'Frasa "Oleh karena itu" menghubungkan definisi tersebut dengan kesimpulan logis bahwa hujan 1 pekan bukan bukti perubahan iklim.',
        'Fungsi konjungsi tersebut adalah menandai **hubungan penyimpulan / akibat logis**.',
      ],
      answer: 'Cuaca bersifat jangka pendek/lokal sedangkan iklim pola $\\ge 30$ tahun; "Oleh karena itu" berfungsi menandai simpulan logis.',
      trapNote: 'Saat memparafrasa kalimat definisi, jangan hilangkan syarat batas angka seperti "minimal 30 tahun".',
    },
  },
];
