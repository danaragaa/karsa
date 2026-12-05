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

## 5. Hierarki Aturan & Penggunaan Skill
- **Prioritas Utama:** `AGENTS.md` dan utilitas `.clay-*` di `src/index.css` selalu menang jika terjadi konflik gaya visual dengan skill eksternal.
- **Aturan `unslop`:** Gunakan untuk menjaga kode tetap ramping (tanpa komentar sampah, tanpa over-engineering) dan menjaga area bacaan soal/pembahasan tetap bersih, TETAPI JANGAN menghapus efek `.clay-*` atau *accent glow* pada Dashboard Bento dan tombol interaktif.
- **Aturan `ponytail`:** Terapkan sesuai cakupan `SKILL.md`-nya tanpa melanggar struktur folder lowercase (`src/pages/`) dan tanpa mengubah skema `src/types/snbt.ts`.

