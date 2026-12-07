import type { SyllabusTopic } from '../../types/study';

export const LBI_ADVANCED_TOPICS: readonly SyllabusTopic[] = [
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
    workedExample: {
      prompt:
        'Teks 1 menyoroti bahwa kendaraan listrik menurunkan emisi knalpot perkotaan hingga 40%. Teks 2 menekankan bahwa proses penambangan nikel baterai membutuhkan pengolahan limbah ketat agar tidak mencemari laut. Bagaimana hubungan kedua teks?',
      steps: [
        'Tentukan kesamaan topik: keduanya membahas kendaraan listrik.',
        'Bandingkan sudut pandang: Teks 1 fokus manfaat hilir (emisi udara), Teks 2 fokus tantangan hulu (limbah baterai).',
        'Teks 2 tidak membantah angka 40% di Teks 1, melainkan melengkapi gambaran dari sisi risiko lingkungan.',
      ],
      answer: 'Kedua teks saling melengkapi dengan menyoroti aspek berbeda (manfaat penggunaan vs tantangan produksi).',
      trapNote: 'Hindari buru-buru memilih "saling bertentangan" jika tidak ada bantahan langsung terhadap klaim teks pertama.',
    },
  },
  {
    id: 'lbi-hots-literasi-sains-ekonomi',
    subtest: 'LBI',
    tier: 'hots',
    title: 'Bedah Bacaan Sains Populer, Ekonomi & Makna Teks Sastra',
    summary:
      'Sesuai kerangka SNPMB, bacaan LBI mencakup **wacana literasi ilmu pengetahuan** (biologi, fisika/energi, kimia lingkungan, indikator ekonomi) serta kutipan **teks sastra**.\n\nUntuk bacaan sains/ekonomi, gambar rantai mekanisme ($A \\uparrow \\implies B \\downarrow \\implies C \\uparrow$) di coretan. Untuk teks sastra, tangkap konflik batin tokoh dan makna simbolik dari dialog/latar, bukan sekadar arti harfiah.',
    keyFormulas: [
      '**Rantai mekanisme sains:** lacak urutan proses (pemicu $\\to$ reaksi/perantara $\\to$ dampak akhir) tanpa perlu hafal teori sekolah di luar teks',
      '**Logika indikator ekonomi:** bedakan inflasi (kenaikan harga), daya beli (kemampuan belanja), dan pertumbuhan (laju output)',
      '**Bedah sastra:** analisis watak tokoh lewat tindakan & dialog, lalu tarik amanat/nilai sosial yang tersirat',
    ],
    commonTraps: [
      'Menjawab bacaan sains memakai hafalan buku biologi/kimia padahal teks menyajikan temuan eksperimen khusus yang berbeda.',
      'Terbalik membaca arah panah sebab-akibat pada rantai ekonomi (misal suku bunga naik $\\to$ kredit melambat).',
      'Menafsirkan metafora sastra secara kaku/harfiah.',
    ],
    workedExample: {
      prompt:
        'Teks sains: "Pemanasan suhu air laut memicu alga fotosintetik (*zooxanthellae*) keluar dari jaringan terumbu karang. Tanpa alga tersebut, karang kehilangan warna sekaligus sumber nutrisi utamanya sehingga rentan mati." Apa akibat langsung keluarnya alga dari karang menurut teks?',
      steps: [
        'Tulis rantai proses dari teks: suhu laut naik $\\to$ alga keluar $\\to$ karang kehilangan warna & nutrisi $\\to$ rentan mati.',
        'Perhatikan kata kunci "akibat langsung keluarnya alga": kehilangan warna (pemutihan) dan kehilangan sumber nutrisi utama.',
        'Kematian karang adalah dampak lanjutan ("sehingga rentan mati"), bukan penyebab keluarnya alga.',
      ],
      answer: 'Terumbu karang kehilangan warna dan sumber nutrisi utamanya.',
      trapNote: 'Pada teks sains, bedakan ketat antara pemicu awal (suhu naik), akibat langsung (hilang warna & nutrisi), dan dampak akhir (rentan mati).',
    },
  },
];
