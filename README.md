# Karsa

**Offline-first UTBK-SNBT exam simulator, structured syllabus roadmap, and hybrid multimodal AI question generator for Android & Web.**

![Version](https://img.shields.io/badge/version-1.17.0-4F46E5?style=flat-square)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Capacitor](https://img.shields.io/badge/Capacitor-Android-119EFF?style=flat-square&logo=capacitor&logoColor=white)
![Offline First](https://img.shields.io/badge/Storage-IndexedDB_(Dexie)-16A34A?style=flat-square)

---

## Overview

**Karsa** is a local-first learning and simulation platform built for Indonesia's national university entrance exam (**UTBK-SNBT**). Designed to run natively on Android via Capacitor without requiring a paid backend server, it bridges the gap between learning foundational concepts from scratch and sitting through a full **195-minute / 160-question** timed exam.

### Key Highlights

* **Anti-Wipe Auto-Resume, Per-Question Edit/Delete & AI Ralat Detector (`v1.17.0`):** Removes silent simulation draft wipes when reloading `/quiz` without `?resume=1`, automatically restores matching drafts (`localStorage` & `activeDrafts`) with a compact `AutoResumeBanner` (`Mulai dari Awal` via `?fresh=1` / `Tutup`), adds `detectAiScratchpadWarning` amber alerts on explanations containing raw AI correction artifacts, and introduces `QuestionEditorSheet` (live `MathText` preview, pill answer keys, 2-step delete confirmation guarding against 0-question packages) wired to `upsertPackageSafely`, `errorBank` cleanup, and `scheduleCloudPush()` across Results and Error Bank.
* **Ordered List & KaTeX Readability Fix (`v1.16.3`):** Merges consecutive numbered list items separated by a single blank line into one `<ol>` block in `markdown-blocks.ts` (fixing `1. 1. 1. 1.` numbering resets in explanations) and relaxes vertical spacing (`leading-7`, `space-y-2`) inside `MathText` so tall fractions and exponents do not collide.
* **Sync Flush, Account Guard & Active Sub-Step Prefill (`v1.16.2`):** Flushes pending debounced cloud pushes immediately on `visibilitychange` (`hidden`), `pagehide`, and Capacitor native `pause` (with leak-free cleanup); adds a `lastBoundUid` safety guard in `karsa.cloudSync.meta.v1` to block cross-account merges on shared devices while keeping local offline data untouched on normal logout; and prefills `/generate` with the currently highlighted sub-step's subtest and title from `LearningItemSheet`.
* **Journey SVG Symmetry & Active Card Polish (`v1.16.1`):** Refines the `Perjalanan` track to a symmetric 4-step wave (`TRACK_WIDTH = 88`, `NODE_X_PATTERN = [44, 60, 44, 28]`), replaces estimated row heights with normal document flow + `useLayoutEffect` / `ResizeObserver`-measured cubic Bezier `<path>` anchors for zero overlap, and tightens active node card proportions (`max-w-lg`, horizontal `Mulai` CTA at `>= 440px`, compact 1-line metadata and `line-clamp-2` title on narrow phones).
* **Dual-View Materi: "Kartu" & "Perjalanan" SVG Learning Path (`v1.16.0`):** Adds a theme-aware (`light`, `sepia`, `dark`) winding SVG Bezier learning path toggle (`karsa.learningViewMode.v1`, default `Perjalanan`) across both `Jalur` (`BAB 1..N` grouped by track + category) and `Jadwal` (`M1..M15` weekly chapters with embedded SNPMB 2027 milestone nodes), rendering all 86 individual sub-steps, exactly 1 global highlighted `active` node with a `Mulai` card, `Latihan Bab` shortcuts to `/generate`, and auto-unlocking amber `Piala Bab` nodes at 100% completion. Also adds sub-step highlight focus inside `LearningItemSheet` and fixes status pill synchronization (`0/1` → `Belum`, `1/3` → `Berjalan`, `1/1` → `Selesai`, `passed` → `Lulus`) without altering stored `masteryMap` or Firestore schemas.
* **Peta Belajar & Jadwal UTBK 2027 (`v1.15.0`):** Rebuilds the Materi tab into a flexible, 0%-start 43-item curriculum across 5 tracks (`Hitung`, `Bahasa Indonesia`, `Logika PU`, `Inggris LBE`, `Drilling & TO`) with deterministic sub-step checklists (`->` arrow chains & `j1-14` comma topics), 17-week calendar (`2026-12-23` anchor, editable start date) + 7 official SNPMB 2027 milestones, 3 sub-tabs (`Hari Ini` with `Ringan`/`Standar`/`Fokus` flexible capacity queue & gentle 7-day *Spaced Repetition* reminders, `Jalur` with per-track progress + preserved 51-topic *Referensi Cepat* accordion, and `Jadwal`), `LearningItemSheet` (Feynman auto-save note, validated `http/https` external video link, `Buat Soal Topik Ini`), automatic Atomic Habits check-in on sub-step completion, and real-time per-key Firestore sync at `users/{uid}/meta/learningPath` (`0` Dexie migration, `0` YouTube embeds).
* **Automatic Real-Time Cloud Sync (`v1.14.0`):** Optional Firebase Auth (Email/Password) + Firestore per-document sync (`users/{uid}/packages|sessions|errorBank|meta/atomicHabits`) that preserves Dexie & `localStorage` offline-first behavior (`0` destructive migrations; graceful local-only mode when `VITE_FIREBASE_*` env vars are absent). Features smart non-destructive newest-wins merge with tombstone support (`deletedAt`), monotonic `totalVotes` & 90-day `completedDates` union for Mode Atomic, debounced auto-push (`650ms`), real-time `onSnapshot` listeners with echo guard, `/settings` page + `CloudSyncCard` / `SyncStatusPill`, while retaining manual JSON backup as *"Cadangan Darurat (Opsional)"*.
* **Zero-to-HOTS Offline Syllabus Roadmap (51 Topics) & Global Search:** Complete 51-topic curriculum across all 7 SNBT subtests (*Fondasi → Inti → HOTS*) with instant cross-subtest search across titles, concepts, formulas, traps, and **Active Recall Worked Examples**, plus mastery tracking and auto-saved personal notes.
* **Native Android Craft × Soft Claymorphism (`v1.5.1`):** Calibrated tactile Soft Claymorphism across 3 reading themes (**Terang**, **Sepia**, **Gelap**) synced with the Android status bar, **S / M / L** font scaling accessible mid-exam, docked clay `BottomNav` with dimensional active pills, unified **44dp `AppTopBar`**, animated **`BottomSheet`** dialogs with keyboard-aware `resizes-content`, double-tap Back exit `Snackbar`, custom searchable **`TopicPickerSheet`**, **Markdown Tables & Lists** inside `<MathText />`, smart fraction/decimal **Short-Answer Grader**, **Option Elimination**, **Sticky Split-View Passage Pinning** (*Kunci Bacaan*), and **1-Click "Masih Bingung? Jelaskan Ulang"** AI tutor across Practice, Results, and Error Bank.
* **Universal BYOK Multi-Provider AI & Dynamic Model Loader (`v1.9.0`):** Local profiles for **Google Gemini**, **OpenAI**, **Anthropic Claude**, OpenRouter, Groq, DeepSeek, Mistral, xAI, Together, Fireworks, Cerebras, and custom gateways. Fetches and searches provider models with a manual model-ID fallback, supports native Android HTTP and browser requests, and sends keys directly to the selected provider.
* **Package Organizer (`v1.9.1`):** Separates **Latihan** and **Try Out** packages with subtest, status, and topic search filters, local archive and restore controls that preserve history and SRS reviews, recent-date groups, and 10-package progressive loading.
* **AI Recovery & Portable Local Notes (`v1.10.0`):** Retries JSON generation once when an OpenAI-compatible provider rejects `response_format`, provides saved-request retry for temporary network, timeout, and quota errors, stores short Error Notes locally, and includes notes plus archived package IDs in optional backups. A weekly reminder helps protect progress; API keys stay on-device and outside backup files.
* **Mode Atomic di Beranda (`v1.13.1`):** Adds a lightweight `localStorage`-backed daily study habit loop (`karsa.atomicHabits.v1`, `0` IndexedDB migration) featuring `AtomicMissionCard` at the top of Beranda (editable daily identity & *Habit Stacking* cue/action via `AtomicSetupSheet`, 14-day dot strip, *"Jangan Bolong 2 Hari"* recovery prompt, cumulative `totalVotes`, and 1-tap *"Salin Log"*), plus stress-free untimed 3-question micro sessions (`atomic-session-launcher.ts`, prioritizing unmastered `errorBank` questions with `LIP`/`LBI` compatibility) and *"Cukup, Aku Menang Hari Ini"* / *"Gas 3 Soal Lagi"* post-session prompts while auto-recording check-ins on any completed session.
* **Anti-Gagal Generator, SNBT 2027 (`LIP` / `LBE`), & Partial Try Out (`v1.13.0`):** Adds structured plain-text / Markdown prompt & parser (`=== BACAAN ===` / `=== SOAL ===`) as default Free Mode format with truncated-output partial rescue, local JSON auto-repair (`<think>` stripping, comments, trailing/missing commas, curly delimiters, single-backslash LaTeX, line/column syntax diagnostics) plus administrative auto-fill and humanized validation messages; updates canonical `SubtestCode` to SNPMB 2027 (`LIP` *Literasi Ilmu Pengetahuan* replacing `LBI`, `LBE` *Literasi Bahasa Inggris*, 160 questions / 195 min total with per-subtest durations labeled as 2026 estimates) while keeping 100% backwards compatibility for stored legacy `LBI` data & backups (`0` IndexedDB migration); and unlocks partial `/tryout-builder` simulations (`>= 1` question with proportional durations), source-order protection for PU 3×10 min blocks, and fault-tolerant per-subtest queue retries.
* **Desktop Polish & Dialog Overhaul (`v1.12.1`):** Extends `DesktopNavSidebar` to `/tryout-builder` and `/result/:sessionId` (auto-hiding only on `/quiz`), upgrades `BottomSheet`, `PackageManagerSheet`, and `TopicDetailSheet` into centered `>= 1024px` modal dialogs with `desktopSize` sizing (`sm`/`md`/`lg`), adds 2-column sticky desktop layouts for `/tryout-builder` (`lg:max-w-5xl`, settings + 7 slots left, sticky summary + launch CTA right) and `/result/:sessionId` (`lg:max-w-5xl`, overview + pacing left, review + error notes right), and expands `AiSettingsModal` / `AiProfileForm` (2-col grid), `ModelPickerSheet` (2-col models), `TopicPickerSheet`, `BatchImportModal`, `BackupRestoreModal`, `ImportPackageModal`, and `AppearanceModal` with zero `< 1024px` mobile regression.
* **Desktop Web Multi-Column Layout & Unified Brand Identity (`v1.12.0`):** Adds a Soft Claymorphism `DesktopNavSidebar` (`>= 1024px`) for primary routes (`/`, `/materi`, `/generate`, `/error-bank`, `/history`) with theme & backup shortcuts, active *Ulasan* count badge, and auto-hide during `/quiz` while hiding mobile `BottomNav` on desktop; expands Beranda (`lg:max-w-6xl` 12-col sticky split), Materi (`lg:max-w-5xl` 2–3 col topic grid), Buat Soal (`lg:max-w-5xl` 7/5 workspace), and Ulasan/Riwayat (`lg:max-w-4xl`/`5xl`) with zero `< 1024px` mobile regression; and unifies the `K` brand mark across `public/favicon.svg`, Android adaptive vectors/mipmaps, and `#5B63F6` Android 12+ & Capacitor splash screens.
* **Simulasi UTBK-SNBT Desktop CBT (`v1.11.0`):** Dedicated `>= 1024px` 2-column CBT exam interface featuring a pre-exam BPPP participant confirmation lobby (pauses timer until *"Mulai Ujian"* and skips on `resume=1`), ~72% left workspace with `A-`/`A`/`A+` font scaling and automatic independent-scroll split-pane reading, ~28% right sidebar (editable participant card, `< 2 min` timer warning, and 5-column green/yellow/neutral UTBK question grid), `fullscreenchange`-synced fullscreen control with auto-exit on finish/exit, and keyboard shortcuts (`A–E`/`1–5` options, `←`/`→` safe navigation, `R` *Ragu-ragu*, input-safe) while keeping the `< 1024px` Android mobile layout identical.
* **Stability & UI Patch (`v1.10.1`):** Isolates resumable quiz drafts by package and mode, gates resume on an explicit link, refreshes archived package state after backup restore, ignores stale AI results after cancellation, and tightens Error Note visibility, retry selection, touch targets, and long profile-name wrapping.
* **Hybrid AI Question Generator (SNPMB 2026/2027 Calibrated):**
  * **Path A (Universal BYOK AI):** Multimodal generation through Gemini, OpenAI-compatible, or Anthropic APIs, supporting Gemini YouTube URLs, **PDF/photo notes (`<= 12 MB`)**, and syllabus topics. It filters reasoning blocks and performs **1× automatic Zod schema repair**.
  * **Path B (Free Mode — 1-Click Copy/Paste):** Shares the same 2027 `snbt-blueprint` & `snbt-markdown-prompt` calibration engine (fail-safe structured text default + JSON option, Data Sufficiency edge cases, `P` vs `Q`, 3-pillar PBM, Saintek/Soshum `LIP`, Formulating→Employing→Interpreting PM, anti-longest-option guardrails, plus optional **Few-Shot Real Exam / FR Style Reference**) with local JSON auto-repair, partial Markdown rescue, and automatic `429` fallback.
* **195-Minute Try Out Builder (`/tryout-builder`):** Assembles official **Full SNBT 2027 (160 questions / 195 min)**, **Half (80 questions / 97.5 min)**, or flexible **partial simulations (`>= 1` question, proportional durations)** from local question pools (preserving ordered PU 3-block slots), fault-tolerant 10-question API queues, or Free Mode batches, remapping question and passage IDs cleanly.
* **Process-Kill Resilient CBT Exam Engine:** Continuous IndexedDB auto-save drafts (`activeDrafts`), anti-drift wall-clock deadline timer (`deadlineMs - Date.now()`) with instant `visibilitychange` resync & manual freeze on *"Simpan & Keluar"*, full **Ragu-ragu** flagging with amber strip/drawer counters & pre-submit warnings, Screen Wake Lock, optional **Strict PU 3×10 min** runtime split, and strict preflight `.json` backup restore validation.
* **Mini Scratchpad (*Kertas Buram*) & SVG Performance Analytics (`v1.7.0`–`v1.7.2`):** Built-in 60fps HTML5 `<canvas>` **Kertas Buram** (*Tembus Pandang* & themed *Kertas Kotak* modes, quadratic Bezier pen, undo-safe eraser, 3 theme-adaptive ink swatches, per-question memory) accessible across all quiz modes, plus pure-SVG **Tren Akurasi** (up to 12 chronological sessions with 75% target line & tap-to-inspect points) and **Kecepatan Jawab & Subtes Prioritas** analytics on `/history` (*Perkembangan* vs *Riwayat*).
* **Spaced Repetition *Ulasan Soal* & Humanized UX Copy (`v1.6.0`–`v1.7.2`):** Local-calendar spaced repetition queue (*Hari Ini* · *Nanti* · *Dikuasai*) with automatic **Sering Salah** detection, 1-tap mistake tagging (**Belum Paham Konsep**, **Kurang Teliti**, **Kepepet Waktu**, **Kena Jebakan**), warm peer-mentor AI explanations across *Jelaskan Ulang* and question generation, and 1-click **"Buat Soal Baru"** transfer to `/generate`.
* **Native Polish, Academic Audit & `/generate` Hardening (`v1.8.0`):** Hidden native & CSS scrollbars (`MainActivity.onStart` + `index.css`), selective `.allow-select` text copying, quiz auto-scroll, WCAG AA `light` muted text contrast, `320px–360px` footer/toolbar ergonomics (`min-h-11` / 44px touch targets), misconception-free 51-topic syllabus (PU/PPU/PBM/LBI/LBE/PK/PM calibrated to SNPMB 2026 vs labeled simulation & reconstruction patterns, 4-option `P vs Q`, PM 3-stage modeling across 4 official contexts), strict 100% `topicId` lock, and subtest-aware `/generate` contracts with `127.5 s/q` PM pacing.

### Screenshots

| Bento Dashboard | Syllabus Roadmap | Hybrid AI Generator | 195m Try Out Builder |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/dashboard.png" alt="Karsa Bento Dashboard" width="200" /> | <img src="docs/screenshots/materi.png" alt="Karsa Syllabus Roadmap" width="200" /> | <img src="docs/screenshots/generate.png" alt="Karsa Hybrid AI Generator" width="200" /> | <img src="docs/screenshots/tryout-builder.png" alt="Karsa 195-Minute Try Out Builder" width="200" /> |

---

## Official SNBT 2027 195-Minute Structure Supported

*(Total 160 questions / 195 min reflects SNPMB 2027; per-subtest minute breakdowns and `PU` sub-block estimates follow 2026 benchmarks while detailed 2027 per-subtest timings are not yet published separately.)*

| Subtest | Code | Questions | Duration (2026 Est.) | Target Pace (2026 Est.) |
| :--- | :---: | :---: | :---: | :---: |
| Penalaran Umum *(Induktif · Deduktif · Kuantitatif)* | `PU` | 30 *(3 × 10)* | 30 min *(3 × 10 min)* | 60.0 s / q |
| Pengetahuan & Pemahaman Umum | `PPU` | 20 | 15 min | 45.0 s / q |
| Pemahaman Bacaan & Menulis | `PBM` | 20 | 25 min | 75.0 s / q |
| Pengetahuan Kuantitatif | `PK` | 20 | 20 min | 60.0 s / q |
| Literasi Ilmu Pengetahuan *(formerly `LBI`)* | `LIP` | 30 | 42.5 min | 85.0 s / q |
| Literasi Bahasa Inggris | `LBE` | 20 | 20 min | 60.0 s / q |
| Penalaran Matematika | `PM` | 20 | 42.5 min | 127.5 s / q |
| **Total** | **7 Subtests** | **160** | **195 min (Official 2027)** | — |

---

## Architecture & Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite | SPA with route-level lazy loading (`materi`, `generate`, `tryout-builder`, `history`) |
| **Styling & UI** | Tailwind CSS v4, Lucide React | Custom Claymorphism utility classes (`.clay-*`), native touch feel, hidden scrollbars |
| **Math Rendering** | KaTeX | Inline & display LaTeX parsing with spaced step-by-step explanation formatting |
| **Local Database** | Dexie.js (IndexedDB v3) | Additive schema migrations (`packages`, `sessions`, `errorBank`, `topicProgress`, `settings`, `activeDrafts`, `tryoutWorkspaces`) |
| **Validation** | Zod v4 | Strict runtime schema validation for imported & AI-generated exam packages |
| **Mobile Runtime** | Capacitor 9 (Android) | Hardware back-button handling, app lifecycle hooks, status bar & splash screen |

### Project Structure

```text
src/
├── components/
│   ├── clay/        # Reusable clay UI cards, BottomNav, BackupRestoreModal, PackageManagerBar
│   ├── generate/    # Hybrid generator forms, AI settings modal, auto/manual panels
│   ├── history/     # Session history & 7-subtest cross-session mastery cards
│   ├── layout/      # Desktop sidebar navigation (DesktopNavSidebar) for >= 1024px viewports
│   ├── math/        # KaTeX + formatted explanation renderer (MathText)
│   ├── quiz/        # Exam header, mobile/desktop CBT shells, question renderers, pacing analytics, overlays
│   ├── study/       # Offline syllabus topic detail sheet & Active Recall WorkedExampleCard
│   └── tryout/      # Try Out Builder slot cards, header controls, batch import modal
├── data/syllabus/   # Modular 51-topic offline syllabus across 7 subtests (17 files)
├── db/              # Dexie v3 database, AI settings, simulation drafts, tryout workspaces
├── hooks/           # Android bridge, background-safe timer, wake lock, draft auto-save
├── pages/           # Lazy-loaded routes (dashboard, materi, generate, tryout-builder, quiz, result, history, error-bank)
├── types/           # Strict TypeScript domain contracts (snbt, study, tryout)
└── utils/           # SNBT prompt blueprint, Gemini REST client, JSON extractor, Zod validator, assembler, backup/restore
```

---

## Getting Started

### Prerequisites

* Node.js `>= 20`
* npm `>= 10`
* *(Optional for Android APK)* Java JDK 17+ & Android SDK

### Local Web Development

```bash
git clone https://github.com/danaragaa/karsa.git
cd karsa
npm install
npm run dev
```

### Lint & Production Build

```bash
npm run lint
npm run build
```

### Android Build (Capacitor)

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

> *(For signed release builds, provide your own local `android/keystore.properties` and `.jks` file—both are excluded via `.gitignore`.)*

---

## Privacy & Security

* **100% Local-First Storage:** All packages, sessions, study notes, and error logs live strictly inside the device's IndexedDB.
* **BYOK API Key Isolation:** Provider keys and profiles stay in this browser or device's local storage. Requests go directly to the configured provider using its protocol, and AI settings stay excluded from exported `.json` progress backups.

---

## License

This project is built for personal educational and portfolio purposes. Feel free to inspect the architecture or fork it for your own study workflow.
