\# SPEC.md — Aplikasi Latihan \& Simulator UTBK-SNBT Offline



\## 1. Tujuan

Aplikasi mobile pribadi (single-user, offline-first) untuk latihan 7 subtes UTBK-SNBT, simulasi \*blocking time\*, evaluasi kecepatan pengerjaan, dan pengulangan soal salah (\*Error Bank\*).



\## 2. Daftar 7 Subtes

1\. `PU` — Penalaran Umum

2\. `PPU` — Pengetahuan \& Pemahaman Umum

3\. `PBM` — Pemahaman Bacaan \& Menulis

4\. `PK` — Pengetahuan Kuantitatif

5\. `LBI` — Literasi dalam Bahasa Indonesia

6\. `LBE` — Literasi dalam Bahasa Inggris

7\. `PM` — Penalaran Matematika



\## 3. Tiga Format Soal yang Wajib Didukung

1\. \*\*Pilihan Ganda (`single\_choice`):\*\* 5 opsi (A–E), satu jawaban benar.

2\. \*\*Pilihan Ganda Kompleks Tabel (`complex\_table`):\*\* Daftar 3–5 pernyataan dengan 2 kolom pilihan (misal: Benar / Salah atau Memperlemah / Tidak Memperlemah). Benar jika seluruh baris cocok.

3\. \*\*Isian Singkat (`short\_answer`):\*\* Input teks/angka singkat, pencocokan mengabaikan spasi berlebih dan kapitalisasi (`trim().toLowerCase()`), mendukung array beberapa variasi jawaban benar (misal `\["12", "12,0", "12.0"]`).



\## 4. Fitur Inti (MVP)

\- \*\*Dashboard Bento Grid:\*\*

&#x20; - \*Indigo Accent Hero Card\* (`.clay-accent`, `col-span-2`): Total soal dikerjakan minggu ini, persentase akurasi, dan tombol cepat lanjut latihan (`.clay-btn-hero`).

&#x20; - Kartu \*Simulasi UTBK\* (`col-span-1`) \& kartu \*Error Bank\* (`col-span-1`, menampilkan jumlah soal salah yang belum tuntas).

&#x20; - Grid 7 subtes + tombol \*Impor Paket JSON\* (`col-span-2`).

\- \*\*Mode Latihan (Practice Mode):\*\*

&#x20; - Tanpa batasan waktu ketat (tetap mencatat stopwatch per soal secara diam-diam).

&#x20; - Tombol "Cek Jawaban" langsung menampilkan status benar/salah dan pembahasan lengkap berformat LaTeX.

\- \*\*Mode Simulasi UTBK (Exam Mode):\*\*

&#x20; - \*Blocking time\* per subtes sesuai `durationSeconds` di paket JSON.

&#x20; - Tidak ada pembahasan selama ujian berlangsung.

&#x20; - Navigasi nomor soal (grid drawer), status \*Terjawab\*, \*Belum\*, dan \*Ragu-ragu\*.

&#x20; - Auto-submit saat waktu habis -> pindah ke halaman Hasil \& Pembahasan lengkap.

\- \*\*Error Bank (Active Recall):\*\*

&#x20; - Otomatis menyimpan soal yang dijawab salah atau melebihi ambang waktu (misal > 120 detik) ke tabel `error\_bank` di IndexedDB.

&#x20; - Pengguna bisa memulai sesi \*Drill Error Bank\*. Jika soal berhasil dijawab benar 2 kali berturut-turut, tandai sebagai \*Mastered\* (keluar dari antrean aktif).

\- \*\*Impor Paket JSON:\*\*

&#x20; - Memilih file `.json` dari penyimpanan lokal (`<input type="file" accept=".json">`).

&#x20; - Divalidasi dengan Zod sebelum disimpan ke IndexedDB. Jika format salah, tampilkan pesan error yang spesifik (field mana yang keliru).



\## 5. Urutan Pengerjaan (Vertical Slices)

\- \*\*Slice 1 (Fondasi \& Core Quiz):\*\* Setup `index.css` (kelas `.clay-\*`), `db.ts`, `<MathText />`, seeding `sample-paket.json`, dan layar Mode Latihan yang mampu merender bacaan panjang + 3 tipe soal + pembahasan.

\- \*\*Slice 2 (Dashboard Bento):\*\* Halaman utama Bento Grid + daftar paket soal + pemilihan subtes.

\- \*\*Slice 3 (Mode Simulasi \& Evaluasi):\*\* Timer \*blocking time\*, status Ragu-ragu, drawer navigasi soal, penyimpanan riwayat sesi, dan halaman Hasil (akurasi + rata-rata detik/soal).

\- \*\*Slice 4 (Error Bank \& Impor JSON):\*\* Logika otomatis Error Bank, sesi drill soal salah, serta modal Impor \& Hapus Paket JSON dengan validasi Zod.

\- \*\*Slice 5 (Polish Android \& Build APK):\*\* Safe-area inset, tombol Back hardware Android (`@capacitor/app`), uji layout HP fisik, dan build APK.

