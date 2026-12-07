import type { SyllabusTopic } from '../../types/study';

export const LBE_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'lbe-fondasi-main-idea',
    subtest: 'LBE',
    tier: 'fondasi',
    title: 'Main Idea, Stated Detail & Contextual Vocabulary',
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
    workedExample: {
      prompt:
        'Sentence: "Unlike previous models that required bulky cables, the *novel* sensor operates wirelessly for up to two years." What is the closest meaning of the word *novel* in this sentence?',
      steps: [
        'Look at the contrast clue "Unlike previous models" — the sensor is being contrasted with older designs.',
        'Eliminate the literal noun meaning ("story book") because *novel* here acts as an adjective modifying *sensor*.',
        'Match the contextual meaning: a design that is *new* or *innovative* compared to previous models.',
      ],
      answer: 'New / innovative.',
      trapNote: 'Always check part of speech first: adjective *novel* means "new/original", not a book.',
    },
  },
  {
    id: 'lbe-inti-author-tone',
    subtest: 'LBE',
    tier: 'inti',
    title: 'Author Purpose, Tone/Attitude & Restatement',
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
    workedExample: {
      prompt:
        'Excerpt: "While early lab results on the new battery look promising, researchers warn that scaling production safely remains a major hurdle." Which word best describes the author tone: *furious*, *cautiously optimistic*, or *indifferent*?',
      steps: [
        'Notice the balanced structure "While ... look promising" (positive note) paired with "warn that ... remains a major hurdle" (warning/limitation).',
        'Eliminate *furious* (too extreme) and *indifferent* (author clearly cares about both promise and risk).',
        'The balanced stance matches **cautiously optimistic** (optimis namun berhati-hati).',
      ],
      answer: 'Cautiously optimistic.',
      trapNote: 'Academic UTBK passages rarely use extreme emotions; watch for moderating pairs like *while/although + warn/however*.',
    },
  },
  {
    id: 'lbe-hots-thread-inference',
    subtest: 'LBE',
    tier: 'hots',
    title: 'Online Forum Thread Synthesis, Assumption & Inference',
    summary:
      'Salah satu format bacaan diskusi di LBE (termasuk pada pola latihan/rekonstruksi utas daring) adalah *online thread* berisi 4–6 komentar netizen dengan nama pengguna berbeda, serta pertanyaan inferensi.\n\nCatat sikap tiap komentator secara singkat (Pro / Kontra / Netral-Saran). Untuk soal **Inference** (*"It can be inferred that..."*), pilih opsi yang paling dekat dengan bukti teks tanpa mengarang skenario baru.',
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
    workedExample: {
      prompt:
        'Thread topic: "Should universities replace 3-hour final exams with project portfolios?" @Rina: "Projects show real skills, not just memorization." @Budi: "Fair point, but grading hundreds of portfolios consistently is tough." Who offers a balanced concern rather than pure support?',
      steps: [
        'Classify @Rina: fully supports project portfolios ("show real skills, not just memorization").',
        'Classify @Budi: acknowledges @Rina ("Fair point") then introduces a practical limitation ("but grading ... is tough").',
        'Therefore, @Budi gives a balanced concern about implementation fairness.',
      ],
      answer: '@Budi.',
      trapNote: 'In forum threads, phrases like "Fair point, but..." or "I see your point, however..." signal a qualified/cautious stance, not full agreement.',
    },
  },
  {
    id: 'lbe-hots-two-text-comparison',
    subtest: 'LBE',
    tier: 'hots',
    title: 'Two-Text Comparison, Organization & Summary',
    summary:
      'Soal HOTS LBE sering membandingkan **Passage 1 dan Passage 2** bertema sama (misalnya dua studi berbeda atau dua sudut pandang kebijakan) serta menanyakan **text organization** (pola pengembangan paragraf) dan ringkasan utuh.\n\nTandai fokus utama, bukti pendukung, dan kesimpulan masing-masing teks agar perbandingan hubungan kedua teks langsung tajam.',
    keyFormulas: [
      '**Relasi 2 teks:** *complementary* (saling melengkapi), *contrasting* (berbeda pandangan), *general-to-specific* (teks 2 memberi contoh konkret dari teks 1)',
      '**Text organization:** kenali pola *cause-effect*, *problem-solution*, *chronological*, atau *comparison-contrast*',
      '**Preceding / Following paragraph:** lihat kalimat **pertama** teks untuk menebak paragraf sebelumnya, dan kalimat **terakhir** untuk paragraf sesudahnya',
    ],
    commonTraps: [
      'Memilih *contradictory* hanya karena Passage 2 membahas sisi berbeda tanpa membantah temuan Passage 1.',
      'Memilih ringkasan yang hanya merangkum Passage 1 dan melupakan poin penting Passage 2.',
      'Terkecoh menebak paragraf lanjutan dari topik paragraf pertama alih-alih kalimat penutup paragraf terakhir.',
    ],
    workedExample: {
      prompt:
        'Passage 1 explains the general mechanism of urban heat islands in megacities. Passage 2 presents a simulated case study of green-roof cooling results in a tropical city. How does Passage 2 relate to Passage 1?',
      steps: [
        'Identify Passage 1 scope: general scientific explanation of urban heat islands.',
        'Identify Passage 2 scope: a specific simulated mitigation case study in a tropical city.',
        'Link them: Passage 2 illustrates a concrete, practical response to the phenomenon introduced in Passage 1.',
      ],
      answer: 'Passage 2 provides a specific real-world case study addressing the general issue explained in Passage 1.',
      trapNote: 'Always compare scope (*general theory* vs *specific case*) before assuming the two passages disagree.',
    },
  },
];
