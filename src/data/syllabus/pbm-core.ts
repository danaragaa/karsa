import type { SyllabusTopic } from '../../types/study';

export const PBM_CORE_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'pbm-fondasi-puebi',
    subtest: 'PBM',
    tier: 'fondasi',
    title: 'Ejaan (EYD V), Kapital, Baku & Imbuhan',
    summary:
      'PBM menguji ketelitian ejaan sesuai EYD Edisi V dan KBBI. Kuasai aturan dasar yang krusial: huruf kapital pada nama geografi dan turunan nama bangsa, penulisan kata depan *di*/*ke* vs imbuhan *di-*/*ke-*, serta pasangan kata baku.\n\nTips cepat: jika kata setelah *di* menunjukkan **tempat/arah** (bisa diganti *ke*/*dari*), tulis terpisah (*di rumah*). Jika menunjukkan **tindakan pasif** (bisa diganti *me-*), tulis serangkai (*dibaca*).',
    keyFormulas: [
      '**Kata depan vs imbuhan:** *di sini*, *ke atas* (pisah) vs *ditulis*, *keluar* (serangkai)',
      '**Kapital geografi:** kapital jika disertai nama diri (*Sungai Musi*), kecil jika jenis/produk (*gula jawa*, *mandi di sungai*)',
      '**Contoh kata baku KBBI:** *aktivitas*, *analisis*, *apotek*, *atlet*, *izin*, *karier*, *praktik*, *risiko*, *sistem*, *teknik*',
    ],
    commonTraps: [
      'Menulis kapital turunan nama bangsa/bahasa berimbuhan: sesuai EYD V, **keindonesiaan**, **mengindonesiakan**, dan **kearab-araban** ditulis **huruf kecil** (kecuali di awal kalimat atau bagian nama diri), sedangkan nama bangsa dasarnya (*bangsa Indonesia*) tetap kapital.',
      'Menulis *di mana* atau *ke mana* serangkai, padahal wajib dipisah.',
      'Lupa peluluhan huruf K-T-S-P saat bertemu awalan *me-* pada kata dasar 1 konsonan awal (*memengaruhi*, *memesona*; *mengkritik* tidak luluh karena gugus konsonan *kr*).',
    ],
    workedExample: {
      prompt:
        'Perbaiki kesalahan ejaan pada kalimat: "Para atlit membeli jeruk Bali di apotik dekat sungai Brantas."',
      steps: [
        'Cek kata baku KBBI: *atlit* seharusnya **atlet**, dan *apotik* seharusnya **apotek**.',
        'Cek huruf kapital nama jenis/produk: *jeruk Bali* adalah nama jenis buah (bukan asal geografi langsung), sehingga ditulis huruf kecil **jeruk bali**.',
        'Cek huruf kapital geografi disertai nama diri: *sungai Brantas* wajib kapital keduanya menjadi **Sungai Brantas**.',
      ],
      answer: 'Para atlet membeli jeruk bali di apotek dekat Sungai Brantas.',
      trapNote: 'Nama tempat yang sudah menjadi nama jenis kuliner/buah (*pisang ambon*, *gula jawa*, *bika ambon*) selalu huruf kecil.',
    },
  },
  {
    id: 'pbm-inti-pemilihan-gagasan',
    subtest: 'PBM',
    tier: 'inti',
    title: 'Pemilihan Gagasan: Judul, Diksi & Pelengkap Kalimat/Paragraf',
    summary:
      'Pilar pertama PBM adalah **pemilihan gagasan**, yang muncul dalam tiga bentuk soal: menentukan **judul**, memilih **diksi** yang tepat, dan melengkapi **kalimat/paragraf rumpang**.\n\nJudul yang presisi mencakup seluruh isi dan tidak lebih luas atau lebih sempit dari teks. Diksi lolos dua saringan berurutan: **baku** menurut KBBI, lalu **cocok konteks** (makna dan pasangan kata yang lazim). Pelengkap rumpang harus menyambung ke kalimat sebelumnya dan sesudahnya tanpa mengulang informasi.',
    keyFormulas: [
      '**Judul presisi:** cocokkan tiga komponen $\\to$ topik + ruang lingkup + sudut pandang; uji apakah SEMUA paragraf tercakup dan tidak ada kata di judul yang tidak dibahas',
      '**Diksi dua saringan:** (1) bentuk baku, mis. *mengubah* (bukan *merubah*), *silakan* (bukan *silahkan*), *nasihat* (bukan *nasehat*), *objek* (bukan *obyek*); (2) kecocokan makna dan pasangan kata di kalimat',
      '**Kolokasi:** pilih pasangan kata yang lazim berdampingan (*menempuh pendidikan*, *mengajukan keberatan*, *menjalankan tugas*)',
      '**Rumpang:** baca 1–2 kalimat sebelum dan sesudah; kalimat yang benar punya rujukan jelas, konjungsi yang sesuai arah logika, dan tidak menyalin isi kalimat tetangga',
    ],
    commonTraps: [
      'Memilih judul terlalu luas ("Pendidikan Anak di Pedesaan") untuk teks tentang satu kegiatan, atau terlalu sempit (hanya membahas satu detail).',
      'Memilih diksi yang terdengar lebih ilmiah padahal tidak baku atau tidak cocok dengan pasangan katanya.',
      'Memilih kalimat rumpang yang topiknya mirip tetapi mengulang kalimat sebelumnya atau memutus rujukan kalimat sesudahnya.',
    ],
    workedExample: {
      prompt:
        'Teks: (P1) Taman baca di Desa Lintas dibuka tiap sore oleh relawan. (P2) Anak-anak meminjam buku gratis dan mengikuti sesi mendongeng. (P3) Kepala desa menyediakan rak dari kayu bekas, dan warga menyumbang buku layak baca. Judul paling tepat? (A) Pendidikan Anak di Pedesaan. (B) Rak Kayu Bekas di Taman Baca. (C) Taman Baca Sore Hari Desa Lintas: Digerakkan Relawan dan Warga. (D) Manfaat Membaca bagi Anak.',
      steps: [
        'Langkah 1 — Rumuskan tiga komponen: topik = taman baca; ruang lingkup = Desa Lintas, kegiatan sore; sudut pandang = digerakkan relawan dan warga.',
        'Langkah 2 — Uji cakupan: (A) dan (D) melebar ke topik lebih besar yang tidak dibahas; (B) hanya menyorot satu detail di P3.',
        'Langkah 3 — (C) mencakup P1 (relawan, sore), P2 (kegiatan anak, tersirat di "taman baca"), dan P3 (warga, kepala desa).',
      ],
      answer: '(C).',
      trapNote: 'Pengecoh (A) paling menjebak karena terdengar "bermakna". Judul yang bagus bukan yang paling luas, melainkan yang pas dengan seluruh isi.',
    },
  },
  {
    id: 'pbm-inti-kalimat-efektif',
    subtest: 'PBM',
    tier: 'inti',
    title: 'Inti Kalimat (S-P), Paralelisme & Kehematan',
    summary:
      'Kalimat efektif wajib memiliki minimal **Subjek** ($S$) dan **Predikat** ($P$) yang jelas, hemat kata (tidak pleonasme), sejajar dalam perincian, serta logis.\n\nJika sebuah kalimat diawali kata depan (*dalam*, *bagi*, *untuk*, *pada*), frasa tersebut berubah menjadi Keterangan ($K$), bukan Subjek — periksa apakah masih ada Subjek lain di kalimat itu.',
    keyFormulas: [
      '**Syarat inti kalimat:** temukan $S$ (siapa/apa yang dibahas) dan $P$ (mengapa/bagaimana/melakukan apa) tanpa perluasan',
      '**Keparalelan:** rincian setara wajib sejenis bentuknya (misal "membaca, menulis, dan menyunting", bukan "...dan penyuntingan")',
      '**Kehematan:** hindari ganda makna seperti "agar supaya", "para siswa-siswa", "sangat indah sekali", "hanya... saja"',
      '**Logika dan ketunggalan makna:** pelaku harus jelas, rincian setara, dan kata rujuk tidak boleh ganda ("Rani bertemu Dewi, lalu **ia** pergi" $\\to$ siapa *ia*?)',
    ],
    commonTraps: [
      'Mengira kalimat panjang pasti punya Subjek, padahal awalannya memakai preposisi ("Dalam penelitian ini membahas..." $\\to$ tidak bersubjek!).',
      'Memasukkan kata *yang* sebelum predikat utama ("Siswa yang berhasil lolos seleksi" $\\to$ hanya frasa, belum ada predikat).',
      'Mengubah makna kalimat asli saat membuang kata untuk alasan kehematan.',
      'Memilih kalimat yang hemat tetapi kehilangan subjek, atau yang ambigu karena kata rujuk (*ia*, *-nya*) tidak jelas merujuk siapa.',
    ],
    workedExample: {
      prompt:
        'Tentukan inti kalimat berikut: "Pada tahun 2026, pemerintah daerah yang baru dilantik itu membangun tiga jembatan penghubung antarwilayah."',
      steps: [
        'Singkirkan Keterangan waktu di awal: "Pada tahun 2026," bukan Subjek.',
        'Cari Subjek inti tanpa perluasan anak kalimat *yang ...*: "pemerintah daerah".',
        'Cari Predikat utama ("membangun") beserta Objek inti ("tiga jembatan" / "jembatan").',
      ],
      answer: 'Pemerintah daerah membangun jembatan.',
      trapNote: 'Kata *yang* selalu memicu perluasan/atribut — jangan pernah memasukkan klausa *yang ...* ke dalam inti $S$-$P$.',
    },
  },
  {
    id: 'pbm-inti-penataan-sisipan',
    subtest: 'PBM',
    tier: 'inti',
    title: 'Penataan Gagasan: Letak Kalimat Sisipan & Urutan Paragraf Padu',
    summary:
      'Pilar kedua SNPMB PBM adalah **penataan gagasan**: menentukan di antara kalimat bernomor (1)–(6) mana sebuah kalimat baru paling logis disisipkan, atau mengurutkan kalimat acak menjadi paragraf koheren.\n\nGunakan **jangkar kohesi**: kata rujuk (*hal ini*, *kondisi tersebut*, *mereka*), pengulangan kata kunci, dan alur umum $\\to$ khusus atau sebab $\\to$ akibat.',
    keyFormulas: [
      '**Teknik jangkar sisipan:** baca subjek/kata rujuk di kalimat sisipan $\\to$ temukan kalimat bernomor yang baru pertama kali memperkenalkan rujukan itu',
      '**Uji sambungan 2 arah:** kalimat sisipan harus menyambung mulus dengan kalimat **sebelumnya** DAN kalimat **sesudahnya**',
      '**Pemecahan paragraf:** pisahkan paragraf tepat ketika pokok bahasan atau sudut pandang berpindah topik',
    ],
    commonTraps: [
      'Meletakkan kalimat sisipan sebelum kata yang dirujuk ("fenomena tersebut") pernah disebut di kalimat sebelumnya.',
      'Hanya mencocokkan kecocokan dengan kalimat sebelum sisipan tanpa mengecek apakah kalimat sesudahnya jadi terputus.',
      'Terkecoh kata kunci sama padahal alur waktunya melompat mundur.',
    ],
    workedExample: {
      prompt:
        '(1) Hutan bakau menahan abrasi di wilayah pesisir. (2) Akarnya yang rapat juga menjadi tempat berlindung ikan kecil. (3) Namun, luasan hutan bakau menyusut akibat alih fungsi lahan. Di mana kalimat "Kondisi penyusutan ini mengancam populasi biota laut." paling tepat disisipkan?',
      steps: [
        'Identifikasi jangkar pada kalimat sisipan: frasa "Kondisi penyusutan ini" wajib merujuk pada kalimat yang membahas penyusutan.',
        'Kalimat (1) dan (2) membahas manfaat bakau; kalimat (3) baru pertama kali memperkenalkan "menyusut".',
        'Maka kalimat sisipan wajib diletakkan tepat **setelah kalimat (3)**.',
      ],
      answer: 'Setelah kalimat (3).',
      trapNote: 'Kata penunjuk *ini/tersebut* hampir selalu merujuk ke kalimat tepat sebelumnya — jadikan patokan utama.',
    },
  },
];
