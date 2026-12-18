import type { SyllabusTopic } from '../../types/study';

export const LBE_CORE_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'lbe-fondasi-main-idea',
    subtest: 'LBE',
    tier: 'fondasi',
    title: 'Main Idea, Stated Detail & Contextual Vocabulary',
    summary:
      'Seperti LIP (sebelumnya LBI), baca pertanyaan LBE terlebih dahulu. Untuk **Main Idea**, jangan berasumsi ide pokok ada di kalimat pertama. Baca paragraf secukupnya, lalu cari pernyataan yang **diterangkan oleh kalimat-kalimat lain**; ia bisa berada di awal, di akhir, di awal dan akhir, atau hanya tersirat.\n\nUntuk **Vocabulary in Context** (*"The word X is closest in meaning to..."*), jangan mengandalkan hafalan arti. Baca satu kalimat penuh dan cari petunjuk kontras (*however*, *unlike*) atau penjelasan (*such as*, *which means*).',
    keyFormulas: [
      '**Uji main idea:** pilih pernyataan yang dicakup oleh semua kalimat paragraf; satu contoh saja = terlalu sempit, melampaui teks = terlalu luas',
      '**Scanning detail:** cari *proper nouns*, tahun, angka, atau istilah unik dari pertanyaan langsung di paragraf',
      '**Pronoun reference:** untuk kata rujuk (*it*, *they*, *those*, *which*), cek nomina terdekat sebelumnya yang cocok jumlah (singular/plural) dan maknanya',
      '**Context clues:** perhatikan penanda definisi, contoh, atau lawan kata di sekitar kata target',
    ],
    commonTraps: [
      'Menentukan main idea hanya dari kalimat pertama padahal paragraf bersifat induktif (inti di akhir) atau kalimat pertama hanya latar.',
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
    id: 'lbe-inti-coherence-topic-sentence',
    subtest: 'LBE',
    tier: 'inti',
    title: 'Paragraph Coherence, Topic Sentence Position & Sentence Function',
    summary:
      'Soal koherensi menanyakan kalimat mana yang menyatakan ide pokok, tidak sesuai, atau paling tepat melengkapi paragraf. Kuncinya memetakan **fungsi tiap kalimat** (*claim*, *explanation*, *example*, *conclusion*), bukan posisinya.\n\nParagraf **deduktif** menaruh ide pokok di awal, **induktif** di akhir, **campuran** di awal dan penegasan akhir, dan sebagian paragraf hanya **tersirat**. Sebelum menjawab, cari kalimat yang diterangkan oleh semua kalimat lain.',
    keyFormulas: [
      '**Posisi ide pokok:** deduktif (awal), induktif (akhir), campuran (awal + penegasan akhir), atau tersirat; jangan menetapkan posisinya sebelum membaca isi',
      '**Uji penghapusan:** hapus satu kalimat; jika paragraf tetap utuh, ia detail atau contoh; jika arah paragraf hilang, ia ide pokok atau jembatan logika',
      '**Penanda koherensi:** *however/yet* (kontras), *for instance* (contoh), *as a result/therefore* (akibat atau simpulan), *moreover* (tambahan); *this/these + noun* merujuk ke kalimat sebelumnya',
      '**Kalimat tidak sesuai:** kata kunci mirip tetapi arah pembahasan berbeda adalah pengecoh klasik',
    ],
    commonTraps: [
      'Memilih kalimat pertama otomatis sebagai topic sentence tanpa mengecek apakah ia hanya latar.',
      'Memilih kalimat yang memuat banyak istilah kunci padahal ia hanya contoh dari ide yang lebih umum.',
      'Mengabaikan kata rujuk dan transisi yang menunjukkan urutan logis kalimat.',
    ],
    workedExample: {
      prompt:
        'Paragraph: "(1) Sofia checked the library catalogue for a book on bird migration. (2) It was missing. (3) She asked two classmates, but neither had it. (4) Eventually, a teacher lent her a personal copy. (5) In short, finding the book depended less on the library system than on the people around her." Which sentence best states the main idea?',
      steps: [
        'Label each sentence: (1) context, (2) problem, (3) failed attempt, (4) successful attempt, (5) conclusion.',
        'Check the transition: *In short* in (5) signals a summary of sentences (1)-(4), so (5) carries the highest weight.',
        'Run the removal test: deleting (5) leaves a story with no point, while deleting (3) loses little.',
      ],
      answer: 'Sentence (5): finding the book depended more on people than on the library system.',
      trapNote: 'The trap is choosing sentence (1) because it names the topic. It only introduces the situation; sentence (5) is what the whole paragraph supports.',
    },
  },
  {
    id: 'lbe-inti-author-tone',
    subtest: 'LBE',
    tier: 'inti',
    title: 'Author Purpose, Tone/Attitude & Restatement',
    summary:
      'Soal **Tone / Attitude** menanyakan perasaan penulis terhadap topik (*objective*, *cautious*, *critical*, *skeptical*, *optimistic*). Bacaan akademik umumnya bernada terukur, jadi pilihan ekstrem seperti *furious* atau *sarcastic* hanya layak dipilih jika teks memuat kata evaluatif yang jelas sebagai bukti.\n\nUntuk **Restatement / Paraphrase**, pastikan makna inti dan hubungan sebab-akibatnya tetap utuh meski kosakata dan struktur aktif-pasifnya berubah.',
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
        'Eliminate *furious* (no evaluative anger words in the text) and *indifferent* (author clearly cares about both promise and risk).',
        'The balanced stance matches **cautiously optimistic** (optimis namun berhati-hati).',
      ],
      answer: 'Cautiously optimistic.',
      trapNote: 'Academic passages usually keep a measured tone; accept an extreme tone word only when the text gives explicit evidence, and watch for moderating pairs like *while/although + warn/however*.',
    },
  },
];
