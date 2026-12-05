\# AGENTS.md — SNBT Drill (Personal Offline Android App)



\## 1. Tech Stack \& Versi

\- \*\*Framework:\*\* React 19 + TypeScript (strict mode) + Vite

\- \*\*Styling:\*\* Tailwind CSS v4 (`@tailwindcss/vite`, konfigurasi via `@import "tailwindcss";` di `src/index.css` — JANGAN buat `tailwind.config.js` gaya v3)

\- \*\*Icons:\*\* `lucide-react`

\- \*\*Math Rendering:\*\* `katex` (wajib lewat komponen reusable `<MathText />`, import `katex/dist/katex.min.css`)

\- \*\*Offline Storage:\*\* `dexie` (IndexedDB) — 100% lokal, TANPA backend, TANPA login/auth

\- \*\*Validation:\*\* `zod` untuk validasi file `.json` yang diimpor pengguna

\- \*\*Mobile Runtime:\*\* Capacitor Android (`webDir: "dist"`)



\## 2. Struktur Folder (Wajib huruf kecil / lowercase)

```text

src/

├── components/

│   ├── clay/         # Primitif UI Bento \\\& Claymorphism (ClayCard, ClayButton, dll)

│   ├── math/         # MathText.tsx (parser LaTeX $...$ dan $$...$$)

│   └── quiz/         # Komponen soal (SingleChoice, ComplexTable, ShortAnswer, PassageViewer)

├── data/             # sample-paket.json untuk seeding awal

├── db/               # Skema \\\& helper Dexie (IndexedDB)

├── pages/            # Halaman utama (lowercase: dashboard.tsx, quiz.tsx, result.tsx, error-bank.tsx)

├── types/            # snbt.ts (single source of truth tipe data)

└── utils/            # Validator Zod, formatter timer, kalkulator skor
```

## 3. Aturan Desain: Bento Grid + Selective Claymorphism
- **Mobile-first only:** Target layar 360px–430px. Bungkus root app dengan `max-w-md mx-auto min-h-dvh` dan hormati `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)`.
- **Gunakan kelas utilitas CSS di `src/index.css`:** Wajib gunakan `.clay-card`, `.clay-card-dark`, `.clay-btn`, `.clay-btn-active`, `.clay-inset`, dan `.clay-accent`. DILARANG menulis arbitrary `shadow-[...]` panjang secara manual di JSX.
- **Selective Claymorphism (Aturan Keterbacaan):**
  - Gunakan efek clay penuh pada Dashboard Bento, header/navigasi, tombol aksi, dan opsi jawaban.
  - Pada area bacaan panjang (LBI/LBE), prompt soal, dan pembahasan, gunakan permukaan bersih (`#F8FAFF`), font minimal `15px` (`leading-relaxed`), dan minim bayangan.
  - Semua rumus block LaTeX (`$$...$$`) wajib di dalam container `overflow-x-auto`.
- **Palet Warna (Wajib dipertahankan):**
  - Canvas background: `#E4E9F7`
  - Surface soal/bacaan: `#F8FAFF`
  - Text primary: `#1D2042`
  - Text muted: `#7B84A6`
  - Accent primary: `#5D6BFF`
  - Feedback: Benar (`#16A34A` / `#DCFCE7`), Salah (`#DC2626` / `#FEE2E2`), Ragu-ragu (`#D97706` / `#FEF3C7`).

## 4. Standar Kode & Verifikasi
- Jangan hardcode soal di komponen UI; semua berasal dari IndexedDB.
- Jaga ukuran file komponen tetap modular (< 250 baris).
- Wajib lolos `npm run lint` dan `npm run build` (`tsc -b && vite build`) sebelum selesai.

## 5. Hierarki Aturan & Penggunaan Skill
- **Prioritas Utama:** `AGENTS.md` dan utilitas `.clay-*` di `src/index.css` selalu menang jika terjadi konflik gaya visual dengan skill eksternal.
- **Aturan `unslop`:** Gunakan untuk menjaga kode tetap ramping (tanpa komentar sampah, tanpa over-engineering) dan menjaga area bacaan soal/pembahasan tetap bersih, TETAPI JANGAN menghapus efek `.clay-*` atau *accent glow* pada Dashboard Bento dan tombol interaktif.
- **Aturan `ponytail`:** Terapkan sesuai cakupan `SKILL.md`-nya tanpa melanggar struktur folder lowercase (`src/pages/`) dan tanpa mengubah skema `src/types/snbt.ts`.

