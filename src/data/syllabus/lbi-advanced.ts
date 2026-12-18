import type { SyllabusTopic } from '../../types/study';

export const LBI_ADVANCED_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'lbi-hots-sintesis-teks',
    subtest: 'LIP',
    tier: 'hots',
    title: 'Sintesis Dua Bacaan, Tujuan & Keberpihakan',
    summary:
      'Soal LIP HOTS kerap menyajikan dua teks ilmiah bertema sama dengan sudut pandang berbeda (misal teks 1 menyoroti manfaat ekonomi/Soshum, teks 2 menyoroti dampak lingkungan/Saintek).\n\nBuat pemetaan singkat di kepala: apa **titik temu** (kesepakatan) kedua teks dan di mana **titik beda** (fokus, bukti, atau sikap penulisnya).',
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
        'Teks 1 (Data Simulasi) menyoroti bahwa dalam studi kasusnya kendaraan listrik menurunkan emisi knalpot perkotaan hingga 40%. Teks 2 menekankan bahwa proses penambangan nikel baterai membutuhkan pengolahan limbah ketat agar tidak mencemari laut. Bagaimana hubungan kedua teks?',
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
    subtest: 'LIP',
    tier: 'hots',
    title: 'Bedah Bacaan Saintek & Ekonomi-Kebijakan Publik',
    summary:
      'Sesuai kerangka SNPMB 2027 (**LIP — Literasi Ilmu Pengetahuan**), fokus subtes ini adalah memahami, menalar, dan menilai teks ilmiah secara luas mencakup **Sains & Teknologi** (kesehatan, lingkungan, biologi, fisika/energi) maupun **Sosial-Humaniora** (ekonomi, kebijakan) — **bukan** hafalan rumus fisika atau tanggal sejarah *(catatan: kisi-kisi rinci resmi LIP belum dirilis penuh)*.\n\nGambar rantai mekanisme ($A \\uparrow \\implies B \\downarrow \\implies C \\uparrow$) langsung di coretan dari bukti teks.',
    keyFormulas: [
      '**Rantai mekanisme sains:** lacak urutan proses (pemicu $\\to$ reaksi/perantara $\\to$ dampak akhir) tanpa perlu hafal rumus fisika/kimia di luar teks',
      '**Logika indikator ekonomi & kebijakan:** bedakan inflasi (kenaikan harga), daya beli (kemampuan belanja), pertumbuhan (laju output), serta dampak kebijakan ke kelompok berbeda',
      '**Uji klaim ilmiah:** cek apakah kesimpulan didukung data/eksperimen teks atau sekadar korelasi dua variabel',
    ],
    commonTraps: [
      'Menjawab bacaan sains memakai hafalan rumus/teori sekolah padahal teks menyajikan temuan eksperimen khusus yang berbeda.',
      'Terbalik membaca arah panah sebab-akibat pada rantai ekonomi/kebijakan (misal suku bunga naik $\\to$ kredit melambat).',
      'Menganggap dua variabel yang bergerak bersamaan otomatis memiliki hubungan sebab-akibat.',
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
  {
    id: 'lbi-hots-sejarah-sosiogeografi',
    subtest: 'LIP',
    tier: 'hots',
    title: 'Bacaan Sejarah & Sosiogeografi (Soshum): Kronologi & Keruangan',
    summary:
      'Bacaan **sejarah** menuntut urutan waktu dan sebab-akibat berlapis: kondisi jangka panjang, pemicu langsung, lalu dampak lanjutan. Bacaan **sosiogeografi** menuntut hubungan ruang (letak, iklim, relief, perairan) dengan perilaku sosial-ekonomi (mata pencaharian, permukiman, migrasi).\n\nTeks bisa memakai kilas balik, sehingga urutan penyebutan belum tentu urutan kejadian. Semua tokoh, tempat, dan angka pada contoh latihan ini fiktif dan berlabel **Data Simulasi**.',
    keyFormulas: [
      '**Garis waktu mini:** tulis tahun/periode dan peristiwa berdampingan; jawab soal urutan dan selang waktu dari garis itu, bukan dari ingatan sejarah',
      '**Tiga lapis sebab:** sebab jangka panjang $\\to$ pemicu langsung $\\to$ dampak lanjutan; soal "penyebab langsung" menunjuk lapis kedua',
      '**Rantai keruangan:** faktor fisik (relief, iklim, perairan) $\\to$ pilihan mata pencaharian atau permukiman $\\to$ pola sosial-ekonomi; periksa arah panah',
      '**Aturan otoritas teks:** fakta sejarah atau geografi yang kamu ingat tetapi tidak ada di teks tidak boleh dipakai untuk menolak atau memilih opsi',
    ],
    commonTraps: [
      'Memakai pengetahuan sejarah dari luar teks (tahun, tokoh) untuk menolak opsi yang sebenarnya sesuai teks.',
      'Menyamakan urutan penyebutan dengan urutan kejadian padahal teks memakai kilas balik.',
      'Menukar sebab jangka panjang, pemicu langsung, dan dampak dalam satu rantai.',
      'Menggeneralisasi kasus satu daerah ke seluruh wilayah.',
    ],
    workedExample: {
      prompt:
        'Teks fiktif (angka = Data Simulasi): "Pelabuhan Teluk Marau pernah menjadi pusat perdagangan rempah di kepulauan fiktif Nusa Arung. Pada 1810, pendangkalan teluk membuat kapal besar tidak dapat bersandar. Pedagang kemudian memindahkan kegiatan ke Pelabuhan Karang Biru, sehingga penduduk Marau turun dari 12.000 jiwa (1800) menjadi 4.000 jiwa (1850). Pendangkalan itu sebelumnya dipercepat oleh pembukaan hutan di hulu sungai pada 1790-an." Apa penyebab langsung turunnya penduduk Marau, dan apa faktor yang lebih awal?',
      steps: [
        'Langkah 1 — Susun garis waktu: 1790-an hutan hulu dibuka $\\to$ pendangkalan dipercepat $\\to$ 1810 kapal besar tidak dapat bersandar $\\to$ pedagang pindah ke Karang Biru $\\to$ penduduk turun (12.000 pada 1800 menjadi 4.000 pada 1850).',
        'Langkah 2 — Tentukan lapisan: pembukaan hutan = sebab awal; kapal tidak dapat bersandar = pemicu langsung; perpindahan pedagang dan turunnya penduduk = dampak.',
        'Langkah 3 — Jawab sesuai soal: penyebab langsung adalah kapal besar tidak dapat bersandar sehingga perdagangan berpindah; faktor awalnya adalah pembukaan hutan di hulu.',
      ],
      answer: 'Penyebab langsung: kapal besar tidak dapat bersandar sehingga pedagang pindah ke Karang Biru. Faktor awal: pembukaan hutan di hulu sungai pada 1790-an mempercepat pendangkalan.',
      trapNote: 'Kalimat tentang pembukaan hutan ditulis paling akhir meski kejadiannya paling awal (kilas balik). Peserta yang mengikuti urutan penyebutan akan menjadikannya dampak, padahal ia sebab awal.',
    },
  },
];
