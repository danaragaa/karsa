import type { SyllabusTopic } from '../../types/study';

export const LITERASI_TOPICS: readonly SyllabusTopic[] = [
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
  },
  {
    id: 'lbi-hots-sintesis-teks',
    subtest: 'LBI',
    tier: 'hots',
    title: 'Sintesis Dua Bacaan, Tujuan & Keberpihakan',
    summary:
      'Soal LBI HOTS kerap menyajikan dua teks bertema sama dengan sudut pandang berbeda (misal teks 1 menyoroti manfaat ekonomi, teks 2 menyoroti dampak lingkungan).\n\nBuat pemetaan singkat di kepala: apa **titik temu** (kesepakatan) kedua teks dan di mana **titik beda** (fokus, bukti, atau sikap penulisnya).',
    keyFormulas: [
      '**Peta 2 teks:** catat 3 hal tiap teks $\\to$ Topik inti, Klaim/posisi, dan Jenis bukti yang dipakai',
      '**Tujuan penulis:** cocokkan dengan bentuk dominan teks (memaparkan data = informatif; mengajak/mengkritik = persuasif/argumentatif)',
      '**Prediksi paragraf lanjut:** lihat kalimat penutup paragraf terakhir untuk menebak arah pembahasan berikutnya',
    ],
    commonTraps: [
      'Menyimpulkan kedua teks "saling bertentangan" padahal keduanya hanya membahas aspek berbeda yang saling melengkapi.',
      'Tertukar atribusi argumen antara Teks 1 dan Teks 2 (atau antara narasumber A dan narasumber B).',
      'Memilih tujuan teks yang hanya berlaku untuk 1 paragraf contoh, bukan keseluruhan wacana.',
    ],
  },
  {
    id: 'lbe-fondasi-main-idea',
    subtest: 'LBE',
    tier: 'fondasi',
    title: 'Main Idea, Stated Detail & Vocab in Context',
    summary:
      'Sama seperti LBI, selalu baca pertanyaan LBE terlebih dahulu. Untuk **Main Idea**, baca kalimat pertama setiap paragraf untuk melihat benang merahnya.\n\nUntuk **Vocabulary in Context** (*"The word X is closest in meaning to..."*), jangan terburu-buru mengartikan dari hafalan — baca 1 kalimat penuh untuk melihat petunjuk kontras (*however*, *unlike*) atau penjelasan (*such as*, *which means*).',
    keyFormulas: [
      '**Scanning detail:** cari *proper nouns*, tahun, angka, atau istilah unik dari pertanyaan langsung di paragraf',
      '**Pronoun reference:** untuk kata rujuk (*it*, *they*, *those*, *which*), cek nomina terdekat sebelumnya yang cocok jumlah (singular/plural) dan maknanya',
      '**Context clues:** perhatikan penanda definisi, contoh, atau lawan kata di sekitar kata target',
    ],
    commonTraps: [
      'Memilih arti kamus paling populer pada kata bermakna ganda (misal *address* = menangani/membahas, bukan alamat; *novel* = baru, bukan buku cerita).',
      'Terkecoh opsi *word-matching* yang menyalin kata persis dari teks tetapi memutarbalikkan subjek dan objeknya.',
      'Salah memilih "NOT stated" / "EXCEPT" karena lupa kata negatif di pertanyaan.',
    ],
  },
  {
    id: 'lbe-inti-author-tone',
    subtest: 'LBE',
    tier: 'inti',
    title: 'Author Purpose, Tone & Paraphrase',
    summary:
      'Soal **Tone / Attitude** menanyakan perasaan penulis terhadap topik (*objective*, *cautious*, *critical*, *skeptical*, *optimistic*). Di bacaan akademik UTBK, jawaban hampir selalu bernada moderat/terukur, jarang yang ekstrem seperti *furious* atau *sarcastic*.\n\nUntuk **Restatement / Paraphrase**, pastikan makna inti dan hubungan sebab-akibatnya tetap utuh meski kosakata dan struktur aktif-pasifnya berubah.',
    keyFormulas: [
      '**Peta Tone umum:** penuh data netral = *informative/objective*; ada peringatan = *cautious/concerned*; mempertanyakan klaim = *skeptical/critical*',
      '**Cek Paraphrase:** cocokkan 3 elemen $\\to$ Subjek/pelaku, Hubungan logis (*although*, *because*, *unless*), dan Cakupan (*most* $\\neq$ *all*)',
      '**Purpose verbs:** *to inform*, *to compare*, *to highlight*, *to refute* (membantah), *to advocate* (mendorong)',
    ],
    commonTraps: [
      'Memilih tone ekstrem (*angry*, *indifferent*, *mocking*) padahal teks hanya menyampaikan kritik ilmiah yang sopan.',
      'Tertukar kata penghubung kontras (*despite*, *whereas*) dengan sebab-akibat (*due to*, *hence*) saat mengecek parafrasa.',
      'Mengira *skeptical* berarti "menolak keras", padahal artinya meragukan/butuh bukti lebih lanjut.',
    ],
  },
  {
    id: 'lbe-hots-thread-inference',
    subtest: 'LBE',
    tier: 'hots',
    title: 'Thread Synthesis, Assumption & Inference',
    summary:
      'Format khas LBE UTBK adalah utas forum (*online thread*) berisi 4–6 komentar netizen dengan nama pengguna berbeda, serta bacaan ganda.\n\nCatat sikap tiap komentator secara singkat (Pro / Kontra / Netral-Saran). Untuk soal **Inference** (*"It can be inferred that..."*), pilih opsi yang paling dekat dengan bukti teks tanpa mengarang skenario baru.',
    keyFormulas: [
      '**Peta Thread:** kelompokkan komentar menjadi 3 kubu $\\to$ Setuju, Menolak, atau Memberi Solusi/Pertanyaan',
      '**Relevant vs Irrelevant:** komentar relevan langsung menjawab inti topik OP (*original poster*), bukan curhat keluar topik',
      '**Inference check:** jawaban benar selalu bisa dibuktikan dengan menunjuk 1–2 kalimat spesifik di bacaan',
    ],
    commonTraps: [
      'Tertukar nama pengguna (*username*) yang menulis opini tertentu saat membaca cepat utas komentar.',
      'Memilih opsi yang terlalu ekstrem (*always*, *never*, *only*, *impossible*) pada pertanyaan inferensi.',
      'Gagal menangkap sarkasme halus atau pertanyaan retoris pada komentar forum sehingga salah mengelompokkan Pro vs Kontra.',
    ],
  },
];
