import type { SyllabusTopic } from '../../types/study';

export const LBE_ADVANCED_TOPICS: readonly SyllabusTopic[] = [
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
      answer: 'Passage 2 provides a specific (simulated) case study addressing the general issue explained in Passage 1.',
      trapNote: 'Always compare scope (*general theory* vs *specific case*) before assuming the two passages disagree.',
    },
  },
  {
    id: 'lbe-hots-personal-literary',
    subtest: 'LBE',
    tier: 'hots',
    title: 'Personal Essay & Literary Appreciation: Narrator Attitude, Figurative Language & Theme',
    summary:
      'Konteks **personal dan apresiasi sastra** (esai reflektif orang pertama, kutipan cerita pendek, prosa puitis) berbeda dari teks saintek dan sosial-humaniora: yang diuji adalah **perasaan narator, makna ungkapan figuratif, pergeseran nada, dan tema**, bukan fakta teknis.\n\nLacak perasaan dari awal, titik balik, sampai akhir. Terjemahkan ungkapan figuratif ke maksud literalnya lalu uji dengan kalimat di sekitarnya. Bedakan **plot** (apa yang terjadi) dari **tema** (gagasan tentang hidup yang didukung kejadian itu).',
    keyFormulas: [
      '**Peta perasaan:** tandai kata emosi di awal, penanda titik balik (*but, until, then, finally*), dan kata emosi di akhir; *tone shift* = jarak antar ketiganya',
      '**Figurative language:** terjemahkan metafora, simile, atau personifikasi ke maksud literal lalu uji ke kalimat sebelum dan sesudahnya',
      '**Tema vs plot:** pilih tema yang bisa dibuktikan oleh lebih dari satu detail, bukan ringkasan kejadian atau moral generik',
      '**Fungsi detail:** untuk "why does the author mention X?", tanyakan apa yang X perlihatkan tentang tokoh atau suasana',
    ],
    commonTraps: [
      'Menafsirkan ungkapan figuratif secara harfiah ("the silence accused her" tidak berarti ada yang menuduh).',
      'Memilih tema moral generik yang tidak punya dukungan detail dalam teks.',
      'Mengabaikan titik balik sehingga perasaan awal narator dipilih sebagai perasaan akhir.',
    ],
    workedExample: {
      prompt:
        'Passage: "For years I avoided the piano in my grandmother\'s hallway. Its keys, yellowed like old teeth, seemed to hold every unspoken argument in our family. Last spring, after she passed away, I finally lifted the lid and pressed a single note. It rang out softly, and for the first time the silence in the house did not feel like an accusation." How does the narrator\'s attitude toward the piano change, and what does the last clause suggest?',
      steps: [
        'Mark the start: "avoided", "unspoken argument" show unease and avoidance.',
        'Mark the turning point: "Last spring ... finally lifted the lid and pressed a single note" shows a deliberate step toward the piano.',
        'Mark the ending and translate the figure: "silence ... did not feel like an accusation" means the silence no longer feels like blame, so the narrator feels calmer, closer to reconciliation.',
      ],
      answer: 'From avoidance and unease to quiet acceptance; the silence no longer feels like blame.',
      trapNote: 'The tempting wrong choice says the narrator remains afraid of the piano because the opening stresses avoidance. It ignores the turning point ("finally") and the shift in the closing clause.',
    },
  },
];
