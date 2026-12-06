import { useState, type ChangeEvent } from 'react';
import { ChevronDown, FileUp, Paperclip, Trash2 } from 'lucide-react';
import { SYLLABUS_TOPICS, TIER_META } from '../../data/syllabus';
import type { GeminiAttachment } from '../../utils/gemini-helpers';
import type { GeneratorConfig, GeneratorSourceType } from '../../utils/snbt-blueprint';
import { TopicPickerSheet } from './TopicPickerSheet';

interface SourceInputSectionProps {
  config: GeneratorConfig;
  attachment: GeminiAttachment | null;
  onChange: (patch: Partial<GeneratorConfig>) => void;
  onTopicSelect: (topicId: string) => void;
  onAttachmentChange: (next: GeminiAttachment | null) => void;
}

const SOURCE_TABS: readonly { value: GeneratorSourceType; label: string }[] = [
  { value: 'topic', label: 'Topik' },
  { value: 'youtube_url', label: 'YouTube' },
  { value: 'text', label: 'Teks' },
  { value: 'file', label: 'PDF/Foto' },
];

const MAX_FILE_BYTES = 12 * 1024 * 1024;
const ALLOWED_MIMES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
const EXT_TO_MIME: Record<string, string> = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};
const FIELD_CLASS =
  'reading-surface w-full p-3 text-sm leading-relaxed text-[#1D2042] placeholder:text-[#7B84A6] focus:outline-none focus:ring-2 focus:ring-[#5D6BFF]/40';

const formatBytes = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const idx = result.indexOf(',');
      if (idx === -1) reject(new Error('Gagal membaca data file'));
      else resolve(result.slice(idx + 1));
    };
    reader.onerror = () => reject(new Error('Gagal membaca file dari perangkat'));
    reader.readAsDataURL(file);
  });
}

export function SourceInputSection({
  config,
  attachment,
  onChange,
  onTopicSelect,
  onAttachmentChange,
}: SourceInputSectionProps) {
  const [fileError, setFileError] = useState<string | null>(null);
  const [topicPickerOpen, setTopicPickerOpen] = useState(false);
  const selectedTopic =
    SYLLABUS_TOPICS.find((t) => t.id === config.topicId) ?? SYLLABUS_TOPICS[0];

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setFileError(null);

    const lowerType = file.type.toLowerCase();
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const mimeType = ALLOWED_MIMES.has(lowerType) ? lowerType : (EXT_TO_MIME[ext] ?? null);
    if (!mimeType) {
      setFileError('Format file belum didukung. Gunakan PDF, JPG, PNG, atau WEBP.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setFileError('Ukuran file melebihi batas aman 12 MB untuk WebView Android.');
      return;
    }

    try {
      const base64Data = await readFileAsBase64(file);
      onAttachmentChange({ fileName: file.name, mimeType, sizeBytes: file.size, base64Data });
    } catch (err) {
      setFileError(err instanceof Error ? err.message : 'Gagal membaca file.');
    }
  };

  return (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold text-[#7B84A6]">Sumber Materi</span>
        <div className="grid grid-cols-4 gap-1.5">
          {SOURCE_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              aria-pressed={config.sourceType === tab.value}
              onClick={() => onChange({ sourceType: tab.value })}
              className={`py-2 px-1.5 text-[11px] sm:text-xs font-semibold whitespace-nowrap ${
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
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-[#1D2042]">Pilih Topik Peta Materi</span>
            <button
              type="button"
              onClick={() => setTopicPickerOpen(true)}
              aria-label="Pilih topik dari Peta Materi"
              className="clay-btn w-full min-h-[48px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left"
            >
              <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                <span className="text-[11px] font-semibold text-[#5D6BFF]">
                  {selectedTopic.subtest} · {TIER_META[selectedTopic.tier].badge}
                </span>
                <span className="text-sm font-semibold text-[#1D2042] truncate">
                  {selectedTopic.title}
                </span>
              </div>
              <ChevronDown size={18} strokeWidth={2} className="text-[#7B84A6] shrink-0" />
            </button>
          </div>
          {topicPickerOpen && (
            <TopicPickerSheet
              selectedTopicId={config.topicId}
              onSelect={onTopicSelect}
              onClose={() => setTopicPickerOpen(false)}
            />
          )}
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
              placeholder="Fokus menit tertentu atau rangkuman bila ingin lanjut di Mode Gratis..."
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

      {config.sourceType === 'file' && (
        <div className="flex flex-col gap-3">
          {attachment ? (
            <div className="reading-surface p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0 flex items-center gap-2.5">
                <Paperclip size={16} strokeWidth={1.75} className="text-[#5D6BFF] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#1D2042] truncate">{attachment.fileName}</p>
                  <p className="text-[11px] text-[#7B84A6] tabular-nums">
                    {formatBytes(attachment.sizeBytes)} · siap dikirim ke Gemini
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onAttachmentChange(null)}
                aria-label="Hapus lampiran"
                className="clay-pill w-8 h-8 flex items-center justify-center text-[#DC2626] shrink-0"
              >
                <Trash2 size={14} strokeWidth={2} />
              </button>
            </div>
          ) : (
            <label className="clay-inset p-4 rounded-2xl flex flex-col items-center gap-1.5 cursor-pointer text-center">
              <FileUp size={20} strokeWidth={1.75} className="text-[#5D6BFF]" />
              <span className="text-xs font-semibold text-[#1D2042]">Pilih Dokumen PDF atau Foto Catatan</span>
              <span className="text-[11px] text-[#7B84A6]">Format PDF, JPG, PNG, WEBP · maks. 12 MB</span>
              <input
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp,*/*"
                onChange={(e) => void handleFileChange(e)}
                className="sr-only"
              />
            </label>
          )}
          {fileError && (
            <p role="alert" className="clay-feedback-wrong rounded-xl px-3 py-2 text-xs">{fileError}</p>
          )}
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-[#1D2042]">Fokus Halaman / Instruksi Tambahan (Opsional)</span>
            <textarea
              rows={2}
              value={config.customNotes}
              onChange={(e) => onChange({ customNotes: e.target.value })}
              placeholder="Misal: fokus bab pertidaksamaan atau soal cerita di halaman 2..."
              className={FIELD_CLASS}
            />
          </label>
        </div>
      )}
    </>
  );
}
