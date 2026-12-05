import type { SyllabusTopic } from '../../types/study';

export const VERBAL_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'ppu-fondasi-makna-kata',
    subtest: 'PPU',
    tier: 'fondasi',
    title: 'Makna Kontekstual, Sinonim & Asosiasi Kata',
    summary:
      'Di PPU, arti kata selalu ditentukan oleh **konteks kalimatnya**, bukan sekadar definisi kamus paling umum. Uji opsi sinonim dengan memasukkannya langsung menggantikan kata target di dalam kalimat asli.\n\nBedakan makna denotatif (lugas), konotatif (kiasan/bernuansa rasa), serta hubungan makna seperti hiponim (khusus $\\to$ umum) dan antonim.',
    keyFormulas: [
      '**Tes substitusi:** kata pengganti harus mempertahankan **kelas kata** (nomina/verba/adjektiva) dan nuansa kalimat',
      '**Pola analogi:** buat 1 kalimat relasi spesifik antara kata $A$ dan $B$ (misal "$A$ adalah alat untuk $B$") lalu uji ke opsi',
      '**Makna imbuhan:** awalan *me-* aktif, *di-* pasif, *pe-* pelaku/alat, *ke-...-an* keadaan/abstrak',
    ],
    commonTraps: [
      'Memilih sinonim yang benar secara kamus, tetapi beda kelas kata atau janggal saat dimasukkan ke kalimat teks.',
      'Terkecoh kata bermakna konotatif (misal "kursi panas", "tangan besi") yang dijawab dengan makna harfiah.',
      'Pada soal asosiasi, memilih kata yang hanya satu tema tanpa menyamakan arah hubungan ($A \\to B$ tertukar jadi $B \\to A$).',
    ],
  },
  {
    id: 'ppu-inti-kepaduan',
    subtest: 'PPU',
    tier: 'inti',
    title: 'Hubungan Antarparagraf & Sikap Penulis',
    summary:
      'Untuk menentukan hubungan dua paragraf, cukup baca kalimat utama dan kalimat penutup paragraf pertama lalu bandingkan dengan kalimat pembuka paragraf kedua.\n\nKenali fungsi paragraf: memperinci/menjelaskan, memberi contoh konkret, membandingkan/mempertentangkan, memaparkan penyebab, atau menyajikan dampak/solusi.',
    keyFormulas: [
      '**Rumus kepaduan:** cari kata rujukan ("hal tersebut", "fenomena ini") dan konjungsi antarparagraf untuk melacak alur gagasan',
      '**Sikap penulis:** deteksi lewat diksi bermuatan nilai (kritis, optimis, prihatin, netral/informatif)',
      '**Kalimat sumbang:** kalimat yang keluar dari satu ide pokok paragraf meski memakai kata kunci yang mirip',
    ],
    commonTraps: [
      'Menyimpulkan hubungan sebab-akibat padahal paragraf kedua hanya memberi rincian contoh dari paragraf pertama.',
      'Menilai sikap penulis sebagai "mendukung" padahal teks hanya memaparkan data secara netral/objektif.',
      'Mengira kalimat pembuka paragraf selalu merupakan ide pokok, padahal ada paragraf induktif yang intinya di akhir.',
    ],
  },
  {
    id: 'ppu-hots-bahasa-panda',
    subtest: 'PPU',
    tier: 'hots',
    title: 'Pola Frasa Setara & Bahasa Buatan (Panda)',
    summary:
      'Soal Bahasa Panda menguji pola morfologi dan urutan kata (hukum $D$-$M$ diterangkan-menerangkan vs $M$-$D$). Bandingkan dua kalimat yang punya **satu kata sama** untuk memetakan kamus mini.\n\nUntuk soal frasa berpola sama, pecah struktur intinya (misal "Nomina + Adjektiva", atau "Verba + Nomina") lalu cocokkan urutan dan maknanya.',
    keyFormulas: [
      '**Langkah dekoding:** cari irisan kata pada 2 kalimat $\\to$ tentukan urutan $S$-$P$-$O$ atau $D$-$M$ $\\to$ cek imbuhan jamak/kala',
      '**Hukum pola frasa:** samakan jenis unsur (N/V/Adj) **dan** posisi inti (diterangkan di depan atau di belakang)',
      '**Kode huruf/angka:** cek pergeseran alfabet ($+k$ / $-k$), pembalikan urutan huruf, atau pemetaan vokal-konsonan',
    ],
    commonTraps: [
      'Menganggap urutan kata bahasa buatan selalu sama dengan bahasa Indonesia ($D$-$M$), padahal sering dibalik seperti bahasa Inggris ($M$-$D$).',
      'Lupa mengecek perubahan imbuhan (misal penanda waktu lampau atau kepemilikan) yang menempel di awal/akhir kata.',
      'Menyamakan frasa yang hanya punya jumlah kata sama tanpa mengecek kelas kata masing-masing unsurnya.',
    ],
  },
  {
    id: 'pbm-fondasi-puebi',
    subtest: 'PBM',
    tier: 'fondasi',
    title: 'Ejaan (EYD V), Kapital, Baku & Imbuhan',
    summary:
      'PBM menguji ketelitian ejaan sesuai EYD V dan KBBI. Prioritaskan aturan yang paling sering keluar: huruf kapital pada nama geografi, penulisan kata depan *di*/*ke* vs imbuhan *di-*/*ke-*, serta pasangan kata baku.\n\nTips cepat: jika kata setelah *di* menunjukkan **tempat/arah** (bisa diganti *ke*/*dari*), tulis terpisah (*di rumah*). Jika menunjukkan **tindakan pasif** (bisa diganti *me-*), tulis serangkai (*dibaca*).',
    keyFormulas: [
      '**Kata depan vs imbuhan:** *di sini*, *ke atas* (pisah) vs *ditulis*, *keluar* (serangkai)',
      '**Kapital geografi:** kapital jika disertai nama diri (*Sungai Musi*), kecil jika jenis/produk (*gula jawa*, *mandi di sungai*)',
      '**Kata baku langganan:** *aktivitas*, *analisis*, *apotek*, *atlet*, *izin*, *karier*, *praktik*, *risiko*, *sistem*, *teknik*',
    ],
    commonTraps: [
      'Menulis kapital nama bangsa/bahasa yang sudah berimbuhan (*Keindonesiaan* benar, tetapi *mengindonesiakan* dan *kearab-araban* huruf kecil).',
      'Menulis *di mana* atau *ke mana* serangkai, padahal wajib dipisah.',
      'Lupa peluluhan huruf K-T-S-P saat bertemu awalan *me-* pada kata dasar 1 konsonan awal (*memengaruhi*, *memesona*; *mengkritik* tidak luluh karena gugus konsonan *kr*).',
    ],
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
    ],
    commonTraps: [
      'Mengira kalimat panjang pasti punya Subjek, padahal awalannya memakai preposisi ("Dalam penelitian ini membahas..." $\\to$ tidak bersubjek!).',
      'Memasukkan kata *yang* sebelum predikat utama ("Siswa yang berhasil lolos seleksi" $\\to$ hanya frasa, belum ada predikat).',
      'Mengubah makna kalimat asli saat membuang kata untuk alasan kehematan.',
    ],
  },
  {
    id: 'pbm-hots-konjungsi-tanda-baca',
    subtest: 'PBM',
    tier: 'hots',
    title: 'Konjungsi Intrakalimat vs Antarkalimat & Koma',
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
  },
];
