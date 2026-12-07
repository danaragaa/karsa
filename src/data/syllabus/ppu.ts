import type { SyllabusTopic } from '../../types/study';

export const PPU_TOPICS: readonly SyllabusTopic[] = [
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
    workedExample: {
      prompt:
        'Kalimat: "Kebijakan subsidi baru itu menuai *gelombang* kritik dari pelaku usaha kecil." Kata *gelombang* pada kalimat tersebut paling tepat diganti dengan kata apa?',
      steps: [
        'Identifikasi kelas kata dan nuansa: *gelombang* di sini nomina bermakna kiasan (konotatif) untuk kritik yang datang bertubi-tubi dalam jumlah besar.',
        'Uji substitusi kata harfiah seperti "ombak" atau "aliran air" — maknanya janggal saat dipasangkan dengan "kritik".',
        'Substitusi "arus" atau "derasnya/banjir" (nomina setara: "arus kritik" atau "rentetan kritik") mempertahankan makna serentak dan beruntun.',
      ],
      answer: 'Rentetan / arus (kritik yang datang bertubi-tubi).',
      trapNote: 'Selalu masukkan kata kandidat langsung ke kalimat utuh; jika terasa kaku, berarti beda nuansa atau kelas kata.',
    },
  },
  {
    id: 'ppu-fondasi-afiksasi-makna',
    subtest: 'PPU',
    tier: 'fondasi',
    title: 'Pembentukan Kata (Imbuhan), Kelompok Kata & Makna Luas-Sempit',
    summary:
      'Analisis pembentukan kata di PPU menguji perubahan makna akibat afiksasi (misal *me-...-kan* kausatif vs *me-...-i* lokatif/berulang), hubungan makna lebih luas (**hipernim**) vs lebih sempit (**hiponim**), serta makna kelompok kata/frasa idiomatis.\n\nCek apakah dua kata berimbuhan memiliki proses pembentukan yang sama dari kata dasarnya.',
    keyFormulas: [
      '**Hipernim vs Hiponim:** *kendaraan* (lebih luas/hipernim) mencakup *sepeda, bus, kereta* (lebih sempit/hiponim)',
      '**Imbuhan -kan vs -i:** *melemparkan batu* (objek bergerak) vs *melempari kaca* (objek sasaran diam/berulang)',
      '**Pergeseran makna:** *spesialisasi* (makna menyempit, mis. "sarjana"), *generalisasi* (meluas, mis. "ibu/bapak"), *ameliorasi* (lebih halus)',
    ],
    commonTraps: [
      'Menyamakan imbuhan *ke-...-an* bermakna "terlalu" (*kebesaran*) dengan *ke-...-an* pembentuk nomina abstrak (*keadilan*).',
      'Tertukar arah hubungan makna lebih luas (umum) dan lebih sempit (khusus).',
      'Mengira kata dasar *mengubah* adalah "rubah", padahal kata dasarnya adalah "ubah".',
    ],
    workedExample: {
      prompt:
        'Manakah kata berimbuhan *ke-...-an* yang memiliki relasi makna imbuhan setara dengan kata *kehujanan* pada kalimat "Ia kehujanan di jalan": (A) kebersihan, (B) kebanjiran, atau (C) kelurahan?',
      steps: [
        'Analisis pembentukan dan makna *kehujanan*: konfiks *ke-...-an* melekat pada nomina peristiwa alam (*hujan*) dengan makna "terkena peristiwa alam secara tidak sengaja".',
        'Uji tiap opsi: *kebersihan* (dari adjektiva *bersih*) menyatakan hal/keadaan abstrak; *kelurahan* (dari nomina *lurah*) menyatakan tempat/wilayah kerja.',
        '*Kebanjiran* (dari nomina peristiwa alam *banjir*) sama-sama bermakna "terkena peristiwa alam secara tidak sengaja", sehingga relasi makna imbuhannya setara dengan *kehujanan*.',
      ],
      answer: '(B) kebanjiran.',
      trapNote: 'Selain kesamaan bentuk *ke-...-an*, uji kesetaraan kelas kata dasar (*hujan* dan *banjir* sama-sama nomina peristiwa alam) serta fungsi maknanya di kalimat.',
    },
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
    workedExample: {
      prompt:
        'Paragraf 1 memaparkan bahwa 60% sampah kota berasal dari sisa makanan rumah tangga. Paragraf 2 dibuka dengan "Untuk menekan angka tersebut, beberapa kota mulai menerapkan sistem kompos komunal." Apa hubungan Paragraf 2 terhadap Paragraf 1?',
      steps: [
        'Rangkum inti Paragraf 1: memaparkan masalah utama (tingginya sampah sisa makanan).',
        'Perhatikan frasa penghubung di awal Paragraf 2: "Untuk menekan angka tersebut" merujuk langsung pada masalah di Paragraf 1.',
        'Isi Paragraf 2 menawarkan langkah penanganan (kompos komunal), sehingga fungsinya menyajikan solusi.',
      ],
      answer: 'Paragraf 2 memaparkan solusi atas permasalahan yang diuraikan pada Paragraf 1.',
      trapNote: 'Jangan terjebak memilih "memaparkan penyebab" karena kompos adalah upaya mengatasi, bukan penyebab sampah.',
    },
  },
  {
    id: 'ppu-hots-bahasa-panda',
    subtest: 'PPU',
    tier: 'hots',
    title: 'Pola Frasa Setara & Bahasa Buatan (Bahasa Panda)',
    summary:
      'Soal Bahasa Buatan (populer dikenal sebagai *Bahasa Panda* pada pola latihan dan rekonstruksi soal) melatih analisis morfologi serta urutan kata (hukum $D$-$M$ diterangkan-menerangkan vs $M$-$D$). Bandingkan dua kalimat yang punya **satu kata sama** untuk memetakan kamus mini.\n\nUntuk soal frasa berpola sama, pecah struktur intinya (misal "Nomina + Adjektiva", atau "Verba + Nomina") lalu cocokkan urutan dan maknanya.',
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
    workedExample: {
      prompt:
        'Dalam bahasa buatan: "kora teli" = rumah besar; "sana kora" = atap rumah; "teli moku" = pintu besar. Bagaimana cara menulis "atap pintu"?',
      steps: [
        'Bandingkan "kora teli" (rumah besar) dan "teli moku" (pintu besar). Irisannya adalah "teli" = besar. Maka "kora" = rumah, "moku" = pintu.',
        'Bandingkan "sana kora" (atap rumah): karena "kora" = rumah, maka "sana" = atap. Perhatikan urutan frasa benda-kepemilikan: "sana kora" = atap rumah ($D$-$M$).',
        'Susun "atap pintu" dengan pola $D$-$M$ yang sama: "sana" (atap) + "moku" (pintu).',
      ],
      answer: 'sana moku.',
      trapNote: 'Perhatikan bahwa kata sifat "teli" (besar) bisa di belakang ("kora teli") atau di depan ("teli moku") — cek pola urutan spesifik tiap jenis frasa.',
    },
  },
];
