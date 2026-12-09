import type { SyllabusTopic } from '../../types/study';

export const PPU_CORE_TOPICS: readonly SyllabusTopic[] = [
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
    id: 'ppu-inti-hubungan-antarkata',
    subtest: 'PPU',
    tier: 'inti',
    title: 'Hubungan Antarkata & Analogi Verbal',
    summary:
      'Soal hubungan antarkata menguji relasi *leksikal*: sinonim, antonim, hiponim–hipernim, meronim (bagian–keseluruhan), alat–fungsi, pelaku–tindakan, tempat–kegiatan, bahan–produk, dan sebab–akibat. Kuncinya satu **kalimat relasi** yang arahnya tetap, lalu diuji pada setiap pasangan opsi.\n\nJangan berhenti pada "satu tema". Pasangan *gunting : kain* dan *cangkul : tanah* sama-sama alat dan objek, tetapi fungsi spesifiknya berbeda (memotong vs menggali).',
    keyFormulas: [
      '**Kalimat relasi:** rumuskan "$A$ adalah alat untuk memotong $B$" (bukan sekadar "$A$ berhubungan dengan $B$"); kalimat yang sama harus berlaku persis pada pasangan jawaban, dengan arah yang sama',
      '**Antonim:** kontradiktif (*hidup–mati*, tidak ada nilai tengah) vs gradasi (*panas–dingin*, masih ada *hangat/sejuk*); keduanya harus sama jenis dengan pasangan soal',
      '**Meronim vs hiponim:** *roda* bagian dari *mobil* (bagian–keseluruhan) tidak sama dengan *sedan* jenis dari *mobil* (jenis–kelompok)',
      '**Saring bertahap:** samakan kelas kata $\\to$ samakan jenis relasi $\\to$ samakan arah ($A \\to B$ tidak boleh menjadi $B \\to A$)',
    ],
    commonTraps: [
      'Memilih pasangan yang hanya satu tema dengan soal tanpa memeriksa jenis relasinya (alat–objek umum vs alat–fungsi spesifik).',
      'Menyamakan meronim (bagian) dengan hiponim (jenis) karena keduanya terasa "di bawah" kata yang lebih besar.',
      'Terbalik arah relasi: soal pelaku : tindakan, opsi jawaban tindakan : pelaku.',
    ],
    workedExample: {
      prompt:
        'GERGAJI : KAYU = ... (A) kunci : pintu, (B) cangkul : tanah, (C) gunting : kain, (D) pensil : buku, (E) sapu : lantai.',
      steps: [
        'Langkah 1 — Rumuskan relasi spesifik: gergaji adalah alat untuk **memotong** kayu (alat $\\to$ objek yang dipotong).',
        'Langkah 2 — Uji tiap opsi dengan kalimat yang sama: kunci membuka/mengunci pintu; cangkul menggali/mengolah tanah; pensil menulis di buku; sapu membersihkan lantai.',
        'Langkah 3 — Hanya *gunting : kain* yang cocok: gunting adalah alat untuk memotong kain, dengan arah alat $\\to$ objek yang sama.',
      ],
      answer: '(C) gunting : kain.',
      trapNote: 'Opsi (B) paling menjebak karena sama-sama alat dan objek yang dikerjai. Perbedaan fungsi (menggali vs memotong) baru terlihat bila kalimat relasinya dibuat spesifik.',
    },
  },
  {
    id: 'ppu-inti-frasa-klausa-konjungsi',
    subtest: 'PPU',
    tier: 'inti',
    title: 'Frasa vs Klausa & Fungsi Konjungsi',
    summary:
      '**Frasa** adalah gabungan dua kata atau lebih yang tidak berpredikat. **Klausa** memiliki predikat (subjek boleh dilesapkan). **Kalimat** adalah klausa yang berdiri sendiri dengan intonasi final. Pembeda tercepatnya adalah uji predikat: ada gerak/keadaan yang diprediksikan tentang subjek atau tidak.\n\nKonjungsi koordinatif (*dan, atau, tetapi*) menyetarakan dua unsur. Konjungsi subordinatif (*karena, jika, meskipun, agar, setelah*) menaruh satu klausa sebagai anak kalimat dari klausa induk.',
    keyFormulas: [
      '**Uji predikat:** ada predikat inti (verba atau predikat bukan verba) $\\to$ klausa; hanya nomina/adjektiva/keterangan tanpa predikat $\\to$ frasa',
      '**Koordinatif vs subordinatif:** *dan/atau/tetapi* menyetarakan; *karena/jika/meskipun/agar* membentuk anak kalimat yang bisa dipindah ke depan induk dengan makna sama',
      '**Klausa relatif:** *yang* membuka klausa di dalam frasa nomina (*pemuda yang rajin itu*), sehingga keseluruhannya tetap frasa jika belum ada predikat utama',
    ],
    commonTraps: [
      'Menganggap rangkaian yang diawali konjungsi atau kata depan pasti frasa; "setelah bel berbunyi" memuat subjek dan predikat sehingga klausa.',
      'Menganggap kata *dan* selalu menghubungkan dua klausa, padahal sering hanya menghubungkan dua kata atau frasa (*guru dan murid*).',
      'Mengira rangkaian panjang dengan *yang* otomatis kalimat, padahal belum ada predikat utama.',
    ],
    workedExample: {
      prompt:
        'Manakah yang berupa klausa, bukan frasa? (A) kursi kayu jati yang kokoh, (B) di bawah pohon mangga itu, (C) sebelum bel berbunyi, (D) para pelajar teladan.',
      steps: [
        'Langkah 1 — Uji predikat pada tiap opsi, bukan melihat panjangnya.',
        'Langkah 2 — (A) frasa nomina: inti *kursi*, diperluas *kayu jati* dan *yang kokoh*, tanpa predikat utama.',
        'Langkah 3 — (B) frasa preposisional; (D) frasa nomina. Keduanya tidak memuat predikat.',
        'Langkah 4 — (C) memuat *bel* (subjek) dan *berbunyi* (predikat), dibuka konjungsi subordinatif *sebelum*, sehingga ia klausa (anak kalimat).',
      ],
      answer: '(C) sebelum bel berbunyi.',
      trapNote: 'Pengecoh terkuatnya adalah (A): ada kata *yang* dan rangkaiannya panjang sehingga terkesan klausa. Tanpa predikat utama, ia tetap frasa.',
    },
  },
];
