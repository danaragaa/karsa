import type { SyllabusTopic } from '../../types/study';

export const LBI_CORE_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'lbi-fondasi-ide-pokok',
    subtest: 'LIP',
    tier: 'fondasi',
    title: 'Scanning Fakta, Angka & Pernyataan Sesuai Teks',
    summary:
      '*(Catatan SNPMB 2027: subtes **LIP — Literasi Ilmu Pengetahuan** 30 soal menggantikan LBI untuk teks ilmiah Saintek & Soshum).* Teknik **scanning** hanya untuk soal yang jawabannya berupa **fakta atau detail**: angka, nama, istilah, tahun, urutan, atau pernyataan yang "sesuai teks". Baca **pertanyaan lebih dulu**, tandai kata kunci spesifik, pindai teks sampai menemukannya, lalu baca satu kalimat sebelum dan sesudahnya untuk memastikan konteks.\n\nScanning tidak cocok untuk gagasan utama, sikap penulis, atau sintesis. Untuk soal semacam itu, pakai pemetaan struktur paragraf di topik berikutnya.',
    keyFormulas: [
      '**Alur scanning:** soal $\\to$ kata kunci (angka/nama/istilah) $\\to$ cari di teks $\\to$ baca 1 kalimat sebelum dan sesudah $\\to$ cocokkan persis',
      '**Penanda kuantitas:** bandingkan persis kata *sebagian, sebagian besar, semua, hanya, meningkat, menurun, rata-rata* dengan teks',
      '**Hitung ulang:** untuk selisih, rata-rata, atau persentase, hitung dari angka di teks, bukan dari ringkasan opsi',
      '**Waspada parafrasa:** kata kunci soal sering diganti padanannya di teks (*menurun* $\\leftrightarrow$ *berkurang*); cari juga padanannya',
    ],
    commonTraps: [
      'Memilih opsi yang kata-katanya persis sama dengan teks, tetapi satu kata kuncinya dibalik ("meningkat" menjadi "menurun", "sebagian" menjadi "seluruh").',
      'Mencampur angka dua kelompok atau dua tahun yang berdekatan di paragraf yang sama.',
      'Menghabiskan lebih dari 2 menit membaca seluruh teks sebelum tahu apa yang ditanyakan soal.',
    ],
    workedExample: {
      prompt:
        'Teks ilustrasi latihan (Data Simulasi): "Pada 2023, koperasi tani Sumber Rejeki mengumpulkan 480 ton gabah dari 60 anggota. Pada 2024, anggota bertambah menjadi 75 orang, tetapi gabah terkumpul turun menjadi 450 ton karena kemarau." Berapa rata-rata gabah per anggota pada 2024, dan bagaimana dibandingkan 2023?',
      steps: [
        'Langkah 1 — Tandai kata kunci soal: "rata-rata", "per anggota", "2024", "dibandingkan 2023".',
        'Langkah 2 — Scan angka 2023: $480 / 60 = 8$ ton per anggota.',
        'Langkah 3 — Scan angka 2024: $450 / 75 = 6$ ton per anggota.',
        'Langkah 4 — Bandingkan: 6 < 8, jadi rata-rata per anggota turun 2 ton walau jumlah anggota bertambah.',
      ],
      answer: '6 ton per anggota; turun 2 ton dari 8 ton pada 2023.',
      trapNote: 'Pengecoh paling menjebak adalah opsi "karena anggota bertambah, hasil per anggota meningkat". Penambahan anggota benar, tetapi menaikkan total tidak otomatis menaikkan rata-rata; teks justru menyebut gabah turun.',
    },
  },
  {
    id: 'lbi-inti-peta-struktur-paragraf',
    subtest: 'LIP',
    tier: 'inti',
    title: 'Peta Struktur Paragraf: Gagasan Utama, Sikap Penulis & Transisi',
    summary:
      'Gagasan utama, sikap penulis, dan sintesis dicari lewat **peta struktur**, bukan scanning kata kunci. Beri label fungsi tiap kalimat: **U** (utama), **P** (penjelas), **C** (contoh), **S** (simpulan/penegasan). Gagasan utama adalah kalimat atau gagasan yang diterangkan oleh kalimat lain.\n\nPosisinya bisa di awal (deduktif), di akhir (induktif), di awal dan akhir (campuran), atau tersirat. Penanda transisi menunjukkan bobot tiap kalimat: *namun* membelokkan arah, *misalnya* menurunkan bobot (contoh), *jadi/dengan demikian* menaikkan bobot (simpulan).',
    keyFormulas: [
      '**Peta fungsi kalimat:** label U/P/C/S pada tiap kalimat; U adalah gagasan yang ditopang kalimat lain',
      '**Penanda transisi:** *namun/tetapi* (belok), *misalnya/seperti* (contoh), *jadi/oleh karena itu/dengan demikian* (simpulan), *selain itu* (tambahan setara)',
      '**Rumus gagasan utama:** topik + pernyataan penulis tentang topik itu; uji apakah semua kalimat lain menopangnya dan tidak lebih luas dari isi teks',
      '**Sikap penulis:** kumpulkan kata bermuatan nilai (*memprihatinkan, patut diapresiasi, sekadar*), lalu tentukan mendukung, mengkritik, atau netral',
    ],
    commonTraps: [
      'Menganggap kalimat pertama otomatis gagasan utama padahal sering hanya latar atau pengantar.',
      'Memilih contoh atau detail yang menarik sebagai gagasan utama paragraf.',
      'Menyamakan sikap narasumber yang dikutip dengan sikap penulis.',
    ],
    workedExample: {
      prompt:
        'Paragraf: "(1) Di Desa Karang Asri, pasar pagi sempat sepi. (2) Pedagang mengeluh pembeli beralih ke toko daring. (3) Pengurus pasar mencoba memperpanjang jam buka hingga malam, tetapi pengunjung tidak bertambah. (4) Barulah setelah pedagang menyediakan layanan antar dan pembayaran nontunai, pengunjung kembali ramai. (5) Dengan demikian, pasar tradisional bertahan bukan karena menolak teknologi, melainkan karena mau beradaptasi." Apa gagasan utamanya?',
      steps: [
        'Langkah 1 — Beri label: (1) latar, (2) masalah, (3) percobaan gagal, (4) solusi yang berhasil, (5) simpulan.',
        'Langkah 2 — Baca penanda: *tetapi* pada (3) membelokkan; *Dengan demikian* pada (5) menandai simpulan, jadi (5) memegang bobot tertinggi.',
        'Langkah 3 — Uji: (1)–(4) semuanya menjadi bukti bagi (5), sehingga gagasan utama berada di akhir paragraf (induktif).',
      ],
      answer: 'Pasar tradisional bertahan karena mau beradaptasi dengan teknologi, bukan menolaknya.',
      trapNote: 'Opsi "Pasar pagi Karang Asri sempat sepi" paling menjebak karena berasal dari kalimat pertama. Itu hanya latar masalah, bukan hal yang ditegaskan penulis.',
    },
  },
  {
    id: 'lbi-inti-inferensi-opini',
    subtest: 'LIP',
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
    subtest: 'LIP',
    tier: 'inti',
    title: 'Menyatakan Ulang Gagasan, Perbedaan Konsep & Fungsi Konjungsi',
    summary:
      'Soal LIP (sebelumnya LBI) kerap meminta **menyatakan ulang gagasan** kalimat panjang dengan kata berbeda, membedakan **dua konsep berdekatan** yang dikontraskan di teks ilmiah, serta menilai **fungsi konjungsi** dalam alur argumen.\n\nPada parafrasa, jaga 3 unsur tetap utuh: subjek pelaku, relasi logis (sebab-akibat vs pertentangan), dan batasan kuantitas.',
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
