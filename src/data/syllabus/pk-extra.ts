import type { SyllabusTopic } from '../../types/study';

export const PK_EXTRA_TOPICS: readonly SyllabusTopic[] = [
  {
    id: 'pk-inti-geometri-pengukuran',
    subtest: 'PK',
    tier: 'inti',
    title: 'Geometri & Pengukuran: Kesebangunan, Lingkaran & Bangun Gabungan',
    summary:
      'Geometri & Pengukuran merupakan ranah resmi SNPMB PK yang menguji relasi sudut, kesebangunan, sifat lingkaran, serta luas atau volume bangun gabungan.\n\nUntuk segitiga sebangun yang saling menempel (misal akibat garis sejajar $DE \\parallel BC$), pastikan perbandingan memakai **sisi penuh** ($AB$ terhadap $AD$), bukan potongannya ($DB$). Pada bangun gabungan, pecah bangun menjadi komponen dasar dan cek apakah jari-jari atau tinggi saling berbagi.',
    keyFormulas: [
      '**Kesebangunan faktor $k$:** jika sisi sebanding bernilai $k$, maka keliling $k$, luas $k^2$, dan volume $k^3$',
      '**Sudut lingkaran:** sudut pusat $= 2 \\times$ sudut keliling pada busur sama; sudut keliling menghadap diameter $= 90^\\circ$; garis singgung $\\perp$ jari-jari ($90^\\circ$)',
      '**Segitiga & jajaran sejajar:** dua sudut bertolak belakang sama besar; sudut berpelurus berjumlah $180^\\circ$; sudut dalam segi-$n = (n-2)\\cdot 180^\\circ$',
      '**Volume bangun putar:** $V_{\\text{tabung}} = \\pi r^2 t$, $V_{\\text{kerucut}} = \\frac{1}{3}\\pi r^2 t$, $V_{\\text{bola}} = \\frac{4}{3}\\pi r^3$',
    ],
    commonTraps: [
      'Pada segitiga dengan garis sejajar $DE \\parallel BC$, memakai rasio potongan $\\frac{DB}{AD}$ sebagai faktor skala luas, bukan sisi segitiga penuh $\\frac{AB}{AD}$.',
      'Lupa mengkuadratkan faktor skala saat berpindah dari rasio panjang ke rasio luas.',
      'Pada bangun gabungan (misal persegi dikurangi setengah lingkaran, atau tabung + kerucut), menghitung tinggi total bangun sebagai tinggi kerucut saja.',
    ],
    workedExample: {
      prompt:
        'Pada segitiga $ABC$, titik $D$ di sisi $AB$ dan $E$ di sisi $AC$ sehingga $DE \\parallel BC$. Diketahui $AD = 4\\text{ cm}$, $DB = 8\\text{ cm}$, dan luas $\\triangle ADE = 12\\text{ cm}^2$. Berapa luas trapesium $BDEC$? (A) $24\\text{ cm}^2$, (B) $48\\text{ cm}^2$, (C) $96\\text{ cm}^2$, (D) $108\\text{ cm}^2$, (E) $144\\text{ cm}^2$.',
      steps: [
        'Inti langkah: bandingkan sisi penuh $\\triangle ABC$ terhadap $\\triangle ADE$, kuadratkan faktor skalanya, lalu kurangkan luas $\\triangle ADE$.',
        'Langkah 1 — Karena $DE \\parallel BC$, maka $\\triangle ADE \\sim \\triangle ABC$ dengan $AB = AD + DB = 4 + 8 = 12\\text{ cm}$.',
        'Langkah 2 — Faktor panjang $k = \\frac{12}{4} = 3$, sehingga luas $\\triangle ABC = 3^2 \\times 12 = 9 \\times 12 = 108\\text{ cm}^2$.',
        'Langkah 3 — Luas trapesium $BDEC = \\text{Luas } \\triangle ABC - \\text{Luas } \\triangle ADE = 108 - 12 = 96\\text{ cm}^2$.',
      ],
      answer: '(C) $96\\text{ cm}^2$.',
      trapNote:
        'Opsi (D) $108$ adalah luas segitiga besar penuh (lupa mengurangkan $\\triangle ADE$), sedangkan (B) $48$ timbul bila memakai rasio $DB : AD = 2$ lalu dikuadratkan ($4 \\times 12$).',
    },
  },
  {
    id: 'pk-inti-analisis-data',
    subtest: 'PK',
    tier: 'inti',
    title: 'Analisis Data: Pemusatan, Penyebaran & Transformasi Konstanta',
    summary:
      'Domain Analisis Data PK mengukur pemahaman bagaimana angka ringkasan bereaksi ketika seluruh data diubah secara seragam: **digeser ($+c$)** atau **dikali ($k$)**.\n\nBedakan tajam dua keluarga ukuran statistik: **ukuran pemusatan** (mean, median, modus, kuartil) mengikuti perkalian **dan** pergeseran, sedangkan **ukuran penyebaran** (jangkauan, jangkauan antarkuartil, simpangan baku) hanya berubah akibat **perkalian** dan **kebal terhadap pergeseran**.',
    keyFormulas: [
      '**Transformasi $y = kx + c$ (pemusatan):** $\\bar{y} = k\\bar{x} + c$, $\\text{Me}_y = k\\text{Me}_x + c$, $Q_{1,y} = kQ_{1,x} + c$ (untuk $k > 0$)',
      '**Transformasi $y = kx + c$ (penyebaran):** $J_y = |k| \\cdot J_x$, $s_y = |k| \\cdot s_x$, dan ragam $s_y^2 = k^2 \\cdot s_x^2$ (konstanta $+c$ hilang!)',
      '**Median terurut:** data ganjil di posisi ke-$\\frac{n+1}{2}$; data genap rata-rata posisi $\\frac{n}{2}$ dan $\\frac{n}{2} + 1$',
    ],
    commonTraps: [
      'Ikut menambahkan atau mengurangkan konstanta pergeseran $+c$ ke dalam jangkauan atau simpangan baku.',
      'Mencari median atau kuartil langsung dari daftar angka mentah sebelum mengurutkannya dari kecil ke besar.',
      'Lupa bahwa mengali data dengan $k$ mengubah **ragam/variansi** sebesar $k^2$, bukan $k$.',
    ],
    workedExample: {
      prompt:
        'Data Simulasi: Lima nilai kuis siswa memiliki rata-rata $60$, median $58$, dan jangkauan $24$. Karena penyesuaian bobot, setiap nilai dikali $1{,}5$ lalu dikurangi $10$. Berturut-turut, berapa rata-rata, median, dan jangkauan barunya? (A) $80, 77, 26$, (B) $80, 77, 36$, (C) $90, 87, 36$, (D) $80, 58, 24$, (E) $90, 77, 26$.',
      steps: [
        'Inti jawaban: rata-rata dan median ikut dikali $1{,}5$ dan dikurangi $10$, sedangkan jangkauan cukup dikali $|1{,}5|$.',
        'Langkah 1 — Rata-rata baru $= 1{,}5(60) - 10 = 90 - 10 = 80$.',
        'Langkah 2 — Median baru $= 1{,}5(58) - 10 = 87 - 10 = 77$.',
        'Langkah 3 — Jangkauan baru $= |1{,}5| \\times 24 = 36$ (pengurangan $10$ menggeser min dan maks sama besar sehingga selisihnya tetap).',
      ],
      answer: '(B) $80, 77, 36$.',
      trapNote:
        'Opsi (A) $80, 77, 26$ menjebak dengan ikut mengurangkan $10$ pada jangkauan ($36 - 10 = 26$); opsi (C) lupa mengurangi $10$ pada ukuran pemusatan.',
    },
  },
  {
    id: 'pk-inti-kaidah-pencacahan',
    subtest: 'PK',
    tier: 'inti',
    title: 'Rangkaian Pencacahan (1): Penjumlahan, Perkalian & Kombinasi',
    summary:
      'Topik ini adalah **tahap pertama** rangkaian Pencacahan $\\to$ Peluang: fokus menghitung berapa banyak cara/titik sampel ($n(A)$ dan $n(S)$) sebelum diubah menjadi peluang di topik lanjutan.\n\nBedakan dua prinsip dasarnya: pakai **penjumlahan** untuk pilihan jalur yang saling menggantikan ("atau"), dan pakai **perkalian** untuk tahapan yang terjadi berurutan ("dan"). Saat menyusun bilangan/posisi bersyarat, selalu isi **slot bersyarat paling ketat terlebih dahulu**.',
    keyFormulas: [
      '**Aturan pengisian slot:** isi posisi paling ketat dulu (ratusan $\\neq 0$, satuan genap/ganjil, posisi ujung) lalu kalikan sisa pilihan per posisi',
      '**Permutasi (urutan penting):** susun $r$ dari $n$ objek berbeda $\\to P(n, r) = \\frac{n!}{(n - r)!}$; siklis $n$ objek $= (n - 1)!$',
      '**Kombinasi (urutan bebas):** pilih tim/jabat tangan/ambil serentak $\\to C(n, r) = \\frac{n!}{r!(n - r)!}$',
      '**Jembatan ke Peluang:** nilai $n(A)$ dan $n(S)$ dari tahap pencacahan langsung dipakai menghitung $P(A) = \\frac{n(A)}{n(S)}$',
    ],
    commonTraps: [
      'Menyusun bilangan dari kiri ke kanan tanpa memperhatikan syarat angka satuan ganjil/genap sehingga terjadi tabrakan dengan angka $0$.',
      'Memakai permutasi saat soal memilih panitia/anggota tim seragam tanpa jabatan berbeda (seharusnya kombinasi).',
      'Lupa bahwa angka tidak boleh berulang mengurangi pilihan slot tersisa satu per satu.',
    ],
    workedExample: {
      prompt:
        'Dari angka $0, 1, 2, 3, 4, 5$ akan disusun bilangan ratusan ganjil terdiri atas $3$ angka **berbeda**. Berapa banyak bilangan yang terbentuk? (A) $36$, (B) $48$, (C) $60$, (D) $72$, (E) $90$.',
      steps: [
        'Inti langkah: kunci dua syarat ketat — satuan harus ganjil ($1, 3, 5$) dan ratusan tidak boleh $0$ — mulai dari satuan.',
        'Langkah 1 — Slot satuan: ada $3$ pilihan angka ganjil ($1, 3,$ atau $5$).',
        'Langkah 2 — Slot ratusan: dari $6$ angka awal, $1$ dipakai di satuan dan $0$ dilarang, sehingga tersisa $6 - 2 = 4$ pilihan.',
        'Langkah 3 — Slot puluhan: $2$ angka sudah terpakai (satuan & ratusan), kini $0$ boleh masuk, sehingga tersisa $6 - 2 = 4$ pilihan. Total $= 4 \\times 4 \\times 3 = 48$.',
      ],
      answer: '(B) $48$.',
      trapNote:
        'Opsi (C) $60$ muncul jika menghitung $5 \\times 4 \\times 3$ (mengisi ratusan $5$ pilihan lalu mengabaikan tabrakan angka ganjil antara ratusan dan satuan); (E) $90$ lupa syarat angka berbeda ($5 \\times 6 \\times 3$).',
    },
  },
];
