import type { SyllabusTopic } from '../../types/study';

export const PPU_ADVANCED_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'ppu-inti-kepaduan',
    subtest: 'PPU',
    tier: 'inti',
    title: 'Kepaduan Paragraf, Hubungan Antarparagraf & Sikap Penulis',
    summary:
      'Paragraf padu punya dua lapis: **kohesi** (perekat bentuk: kata rujuk, pengulangan kata kunci, konjungsi) dan **koherensi** (kesinambungan makna: satu ide pokok yang ditopang semua kalimat). Kalimat yang kata kuncinya mirip tetapi arah bahasannya berbeda adalah **kalimat sumbang**.\n\nUntuk hubungan dua paragraf, bandingkan fungsi paragraf pertama (masalah, definisi, penyebab) dengan kalimat pembuka paragraf kedua. Ide pokok bisa di awal, di akhir, di awal dan akhir, atau tersirat; jangan menetapkan posisi sebelum membaca isinya.',
    keyFormulas: [
      '**Uji kohesi:** cari kata rujuk (*hal tersebut, fenomena ini*) dan konjungsi antarparagraf untuk melacak alur gagasan',
      '**Uji kalimat sumbang:** hapus kalimat yang dicurigai; jika ide pokok tetap utuh dan kalimat itu tidak ditopang atau menopang apa pun, ia sumbang',
      '**Fungsi paragraf kedua:** memerinci, memberi contoh, membandingkan/mempertentangkan, memaparkan penyebab, atau menyajikan dampak/solusi',
      '**Sikap penulis:** deteksi lewat diksi bermuatan nilai (kritis, optimis, prihatin) dan beda dengan sikap narasumber yang dikutip',
    ],
    commonTraps: [
      'Menyimpulkan hubungan sebab-akibat padahal paragraf kedua hanya memberi rincian contoh dari paragraf pertama.',
      'Menilai sikap penulis "mendukung" padahal teks hanya memaparkan data secara netral, atau menyamakan sikap narasumber dengan sikap penulis.',
      'Mengira kalimat pembuka selalu ide pokok, padahal ada paragraf induktif yang intinya di akhir.',
      'Mencoret kalimat bukan sumbang hanya karena tidak memuat kata kunci utama, padahal ia bisa menjadi jembatan logis.',
    ],
    workedExample: {
      prompt:
        'Data Simulasi: Paragraf 1 memaparkan bahwa 60% sampah kota berasal dari sisa makanan rumah tangga. Paragraf 2 dibuka dengan "Untuk menekan angka tersebut, beberapa kota mulai menerapkan sistem kompos komunal." Apa hubungan Paragraf 2 terhadap Paragraf 1?',
      steps: [
        'Langkah 1 — Rangkum fungsi Paragraf 1: memaparkan masalah utama (tingginya sampah sisa makanan).',
        'Langkah 2 — Lacak kohesi: "Untuk menekan angka tersebut" merujuk langsung ke angka dan masalah di Paragraf 1.',
        'Langkah 3 — Tentukan fungsi Paragraf 2: menawarkan langkah penanganan (kompos komunal), sehingga fungsinya menyajikan solusi.',
      ],
      answer: 'Paragraf 2 memaparkan solusi atas permasalahan yang diuraikan pada Paragraf 1.',
      trapNote: 'Jangan memilih "memaparkan penyebab" karena kompos adalah upaya mengatasi, bukan penyebab sampah.',
    },
  },
  {
    id: 'ppu-hots-bahasa-panda',
    subtest: 'PPU',
    tier: 'hots',
    title: 'Pola Frasa Setara & Bahasa Buatan (Bahasa Panda)',
    summary:
      'Soal bahasa buatan (populer disebut *Bahasa Panda* pada pola latihan dan rekonstruksi soal, bukan istilah resmi dalam kerangka SNPMB) diselesaikan seperti linguis lapangan: **bandingkan token yang berulang, rumuskan hipotesis, lalu uji pada SEMUA data**. Jangan berasumsi urutannya sama dengan bahasa Indonesia ($D$-$M$, $S$-$P$-$O$) atau bahasa Inggris. Urutan harus dibuktikan oleh data.\n\nBila data tidak cukup untuk memutuskan satu unsur, jangan memaksa; cari opsi yang konsisten dengan seluruh data, bukan yang terasa wajar.',
    keyFormulas: [
      '**Pasangan minimal:** dua kalimat yang hanya berbeda satu token $\\to$ token itu pembawa perbedaan makna; token yang selalu muncul bersama makna tetap (mis. "mengejar") $\\to$ kandidat verba atau penanda',
      '**Uji pertukaran posisi:** jika dua token bertukar tempat dan peran ikut bertukar $\\to$ urutan membawa informasi peran; jika tidak, peran dibawa penanda atau imbuhan',
      '**Uji hipotesis:** rumuskan hipotesis (mis. "verba di awal", "pelaku sebelum sasaran"), lalu cek pada seluruh data; satu data yang melanggar $\\to$ revisi hipotesis, jangan abaikan data itu',
      '**Kode huruf/angka:** cek pergeseran alfabet ($+k$ / $-k$), pembalikan urutan huruf, atau pemetaan vokal-konsonan; verifikasi pada minimal 2 pasangan',
    ],
    commonTraps: [
      'Menganggap urutan bahasa buatan pasti sama dengan bahasa Indonesia atau Inggris, lalu menyusun jawaban tanpa menguji data.',
      'Menetapkan makna sebuah token dari satu data saja, padahal token itu bisa memuat imbuhan, penanda kala, atau penanda jamak.',
      'Mengabaikan data yang tidak cocok dengan hipotesis awal, lalu memaksakan hipotesis itu.',
    ],
    workedExample: {
      prompt:
        'Dalam bahasa buatan fiktif: (1) "pami tiro kesu" = Kucing mengejar tikus. (2) "pami kesu tiro" = Tikus mengejar kucing. (3) "pami tiro lara" = Kucing mengejar anjing. Bagaimana menulis "Anjing mengejar kucing"?',
      steps: [
        'Langkah 1 — Token berulang: "pami" ada di ketiga kalimat dan "mengejar" ada di ketiganya, sehingga hipotesis awal: *pami* = mengejar.',
        'Langkah 2 — Bandingkan (1) dan (3): hanya token ketiga berubah (*kesu* $\\to$ *lara*) dan padanannya tikus $\\to$ anjing, sehingga *kesu* = tikus, *lara* = anjing, dan *tiro* = kucing.',
        'Langkah 3 — Uji pertukaran (1) vs (2): tukar posisi *tiro* dan *kesu*, peran pelaku ikut bertukar. Hipotesis urutan: verba (posisi 1) $\\to$ pelaku (posisi 2) $\\to$ sasaran (posisi 3).',
        'Langkah 4 — Terapkan pada kalimat target, dengan pelaku anjing dan sasaran kucing: *pami* + *lara* + *tiro*.',
      ],
      answer: 'pami lara tiro.',
      trapNote: 'Pengecoh paling licin adalah "lara pami tiro" (pola subjek-verba-objek ala Indonesia) dan "pami tiro lara" (peran pelaku dan sasaran tertukar). Hanya data pasangan (1) dan (2) yang membuktikan posisi peran.',
    },
  },
];
