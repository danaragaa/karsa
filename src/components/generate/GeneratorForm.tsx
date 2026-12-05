import { SUBTEST_FILTER_LIST, SYLLABUS_TOPICS, TIER_META } from '../../data/syllabus';
import type { SubtestCode } from '../../types/snbt';
import type {
  GeneratorConfig,
  GeneratorDifficulty,
  GeneratorSourceType,
  QuestionCountOption,
} from '../../utils/snbt-blueprint';

interface GeneratorFormProps {
  config: GeneratorConfig;
  onChange: (patch: Partial<GeneratorConfig>) => void;
  onTopicSelect: (topicId: string) => void;
}

const SOURCE_TABS: readonly { value: GeneratorSourceType; label: string }[] = [
  { value: 'topic', label: 'Topik Silabus' },
  { value: 'youtube_url', label: 'Link YouTube' },
  { value: 'text', label: 'Teks Materi' },
];

const COUNT_OPTIONS: readonly QuestionCountOption[] = [5, 10, 15, 20];

const DIFFICULTY_OPTIONS: readonly {
  value: GeneratorDifficulty;
  label: string;
  hint: string;
}[] = [
  { value: 'fondasi', label: 'Fondasi', hint: 'Cek pemahaman konsep dasar dari 0' },
  { value: 'utbk', label: 'Standar UTBK', hint: 'Setara tingkat kesulitan & pengecoh SNBT asli' },
  { value: 'hots', label: 'Hard +1', hint: 'Lebih menantang dari UTBK asli, penalaran berlapis' },
];

const ALL_SUBTESTS: readonly SubtestCode[] = SUBTEST_FILTER_LIST.map((s) => s.code);
const FIELD_CLASS =
  'reading-surface w-full p-3 text-sm leading-relaxed text-[#1D2042] placeholder:text-[#7B84A6] focus:outline-none focus:ring-2 focus:ring-[#5D6BFF]/40';

export function GeneratorForm({ config, onChange, onTopicSelect }: GeneratorFormProps) {
  const activeDiff =
    DIFFICULTY_OPTIONS.find((item) => item.value === config.difficulty) ?? DIFFICULTY_OPTIONS[1];
  const allSelected = config.subtests.length === ALL_SUBTESTS.length;

  const toggleSubtest = (code: SubtestCode) => {
    if (config.subtests.includes(code)) {
      if (config.subtests.length <= 1) return;
      onChange({ subtests: config.subtests.filter((c) => c !== code) });
      return;
    }
    onChange({ subtests: [...config.subtests, code] });
  };

  return (
    <section className="clay-card p-4 flex flex-col gap-4" aria-label="Konfigurasi generator soal">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold text-[#7B84A6]">Sumber Materi</span>
        <div className="grid grid-cols-3 gap-2">
          {SOURCE_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              aria-pressed={config.sourceType === tab.value}
              onClick={() => onChange({ sourceType: tab.value })}
              className={`py-2 px-2 text-xs font-semibold whitespace-nowrap ${
                config.sourceType === tab.value ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {config.sourceType === 'topic' && (
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-[#1D2042]">Pilih Topik Peta Materi</span>
            <select
              value={config.topicId}
              onChange={(e) => onTopicSelect(e.target.value)}
              className="reading-surface w-full px-3.5 py-2.5 text-sm font-medium text-[#1D2042] focus:outline-none focus:ring-2 focus:ring-[#5D6BFF]/40"
            >
              {SYLLABUS_TOPICS.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  [{topic.subtest} · {TIER_META[topic.tier].badge}] {topic.title}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-[#1D2042]">Catatan / Fokus Tambahan (Opsional)</span>
            <textarea
              rows={2}
              value={config.customNotes}
              onChange={(e) => onChange({ customNotes: e.target.value })}
              placeholder="Otomatis terisi dari catatan pribadi topik bila ada..."
              className={FIELD_CLASS}
            />
          </label>
        </div>
      )}

      {config.sourceType === 'youtube_url' && (
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-[#1D2042]">Tautan Video YouTube Publik</span>
            <input
              type="url"
              value={config.youtubeUrl}
              onChange={(e) => onChange({ youtubeUrl: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=..."
              className={FIELD_CLASS}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-[#1D2042]">Rangkuman / Poin Video (Opsional)</span>
            <textarea
              rows={2}
              value={config.customNotes}
              onChange={(e) => onChange({ customNotes: e.target.value })}
              placeholder="Tempel poin penting atau transkrip jika AI tujuan tidak bisa membuka tautan video..."
              className={FIELD_CLASS}
            />
          </label>
        </div>
      )}

      {config.sourceType === 'text' && (
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-[#1D2042]">Teks / Ringkasan Materi</span>
          <textarea
            rows={4}
            value={config.sourceText}
            onChange={(e) => onChange({ sourceText: e.target.value })}
            placeholder="Tempel catatan belajar, artikel, daftar rumus, atau materi yang ingin dijadikan soal SNBT..."
            className={FIELD_CLASS}
          />
        </label>
      )}

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#7B84A6]">Target Subtes</span>
          <span className="text-[11px] font-medium text-[#7B84A6] tabular-nums">
            {config.subtests.length} dipilih
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto py-4 px-3 -my-4 -mx-3">
          <button
            type="button"
            onClick={() => onChange({ subtests: allSelected ? ['PK'] : [...ALL_SUBTESTS] })}
            className={`px-3 py-2 text-xs font-semibold shrink-0 whitespace-nowrap ${
              allSelected ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
            }`}
          >
            Semua (7)
          </button>
          {SUBTEST_FILTER_LIST.map(({ code, name }) => {
            const active = config.subtests.includes(code);
            return (
              <button
                key={code}
                type="button"
                title={name}
                aria-pressed={active}
                onClick={() => toggleSubtest(code)}
                className={`px-3 py-2 text-xs font-semibold shrink-0 ${
                  active ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
                }`}
              >
                {code}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold text-[#7B84A6]">Jumlah Soal</span>
        <div className="grid grid-cols-4 gap-2">
          {COUNT_OPTIONS.map((count) => (
            <button
              key={count}
              type="button"
              aria-pressed={config.questionCount === count}
              onClick={() => onChange({ questionCount: count })}
              className={`py-2 text-xs font-semibold tabular-nums ${
                config.questionCount === count ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
              }`}
            >
              {count} soal
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold text-[#7B84A6]">Level Kesulitan</span>
        <div className="grid grid-cols-3 gap-2">
          {DIFFICULTY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              aria-pressed={config.difficulty === opt.value}
              onClick={() => onChange({ difficulty: opt.value })}
              className={`py-2 px-2 text-xs font-semibold whitespace-nowrap ${
                config.difficulty === opt.value ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-[#7B84A6]">{activeDiff.hint}</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          aria-pressed={config.includeMixedTypes}
          onClick={() => onChange({ includeMixedTypes: !config.includeMixedTypes })}
          className={`p-3 rounded-2xl text-left flex flex-col gap-0.5 ${
            config.includeMixedTypes ? 'clay-option-selected text-[#1D2042]' : 'clay-btn text-[#7B84A6]'
          }`}
        >
          <span className="text-xs font-semibold text-[#1D2042]">Campur 3 Tipe</span>
          <span className="text-[11px]">PG, Tabel & Isian</span>
        </button>

        <button
          type="button"
          aria-pressed={config.randomizeAngle}
          onClick={() => onChange({ randomizeAngle: !config.randomizeAngle })}
          className={`p-3 rounded-2xl text-left flex flex-col gap-0.5 ${
            config.randomizeAngle ? 'clay-option-selected text-[#1D2042]' : 'clay-btn text-[#7B84A6]'
          }`}
        >
          <span className="text-xs font-semibold text-[#1D2042]">Variasi Acak</span>
          <span className="text-[11px]">Konteks & angka segar</span>
        </button>
      </div>
    </section>
  );
}
