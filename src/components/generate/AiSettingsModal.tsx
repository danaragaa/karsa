import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, KeyRound, Loader2, Plus, Trash2, Wifi } from 'lucide-react';
import { BottomSheet } from '../clay/BottomSheet';
import { AiProfileForm } from './AiProfileForm';
import { useAiProfileActions } from './useAiProfileActions';
import { DEFAULT_GEMINI_PROFILE } from '../../utils/ai/ai-presets';
import { getAiConfig, saveAiProfile, setActiveAiProfile } from '../../utils/ai/ai-storage';
import type { AiProviderProfile } from '../../utils/ai/ai-types';
import type { AiSettings } from '../../db/ai-settings';

type ProfileProps = {
  settings: AiProviderProfile;
  onSaved?: (profile: AiProviderProfile) => void;
  onClose: () => void;
};

type LegacyProps = {
  settings: AiSettings;
  onSaved?: (settings: AiSettings) => void;
  onClose: () => void;
};

type AiSettingsModalProps = ProfileProps | LegacyProps;

function profileFromSettings(settings: AiProviderProfile | AiSettings): AiProviderProfile {
  return 'protocol' in settings
    ? settings
    : { ...DEFAULT_GEMINI_PROFILE, apiKey: settings.apiKey, model: settings.modelId };
}

export function AiSettingsModal(props: AiSettingsModalProps) {
  const legacy = !('protocol' in props.settings);
  const requested = useMemo(() => profileFromSettings(props.settings), [props.settings]);
  const [profiles, setProfiles] = useState<AiProviderProfile[]>([requested]);
  const [activeId, setActiveId] = useState(requested.id);
  const [draft, setDraft] = useState(requested);
  const [loading, setLoading] = useState(true);
  const notifySaved = (profile: AiProviderProfile) => {
    if (legacy) (props as LegacyProps).onSaved?.({ apiKey: profile.apiKey, modelId: profile.model });
    else (props as ProfileProps).onSaved?.(profile);
  };
  const actions = useAiProfileActions({
    draft, profiles, activeId, setProfiles, setActiveId, setDraft,
    onSaved: notifySaved, onClose: props.onClose,
  });
  const setPickerStatus = actions.setPickerStatus;

  useEffect(() => {
    let current = true;
    void getAiConfig().then(async config => {
      let list = config.profiles;
      if (!list.some(profile => profile.id === requested.id)) {
        await saveAiProfile(requested);
        list = [...list, requested];
      }
      const selectedId = legacy ? requested.id : config.activeProfileId;
      if (selectedId !== config.activeProfileId) await setActiveAiProfile(selectedId);
      const selected = list.find(profile => profile.id === selectedId) ?? list[0];
      if (current) {
        setProfiles(list);
        setActiveId(selected.id);
        setDraft(selected);
      }
    }).catch(() => {
      if (current) setPickerStatus({ ok: false, text: 'Profil AI gagal dimuat dari penyimpanan perangkat.' });
    }).finally(() => {
      if (current) setLoading(false);
    });
    return () => { current = false; };
  }, [legacy, requested, setPickerStatus]);

  return (
    <BottomSheet
      ariaLabel="Pengaturan AI"
      title="Pengaturan AI"
      subtitle={'Profil Aktif · ' + draft.name}
      leading={<span className="clay-inset min-h-11 min-w-11 rounded-2xl flex items-center justify-center text-(--accent-primary)"><KeyRound size={17} /></span>}
      closeDisabled={actions.busy}
      desktopSize="lg"
      onClose={props.onClose}
    >
      <section className="flex flex-col gap-2" aria-label="Profil tersimpan">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-(--text-primary)">Profil Aktif</h3>
          <button
            type="button"
            disabled={actions.busy || loading}
            onClick={() => void actions.handleNew()}
            className="clay-btn min-h-11 min-w-11 rounded-2xl px-3 text-xs font-semibold text-(--text-primary) inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <Plus size={16} />
            <span>Profil Baru</span>
          </button>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {profiles.map(profile => (
            <button
              type="button"
              key={profile.id}
              aria-pressed={activeId === profile.id}
              disabled={actions.busy || loading}
              onClick={() => void actions.handleSelect(profile)}
              className={'min-h-11 min-w-11 shrink-0 rounded-2xl px-3 py-1.5 text-left ' + (activeId === profile.id ? 'clay-pill-accent text-white' : 'clay-pill text-(--text-primary)')}
            >
              <span className="flex items-center gap-1.5">
                {activeId === profile.id && <CheckCircle2 size={13} />}
                <span className="max-w-40 truncate text-xs font-semibold">{profile.name}</span>
              </span>
              <span className={'block max-w-40 truncate text-xs ' + (activeId === profile.id ? 'text-white/80' : 'text-(--text-muted)')}>{profile.model || 'ID model belum diatur'}</span>
            </button>
          ))}
        </div>
      </section>

      {loading ? (
        <p role="status" className="reading-surface rounded-2xl border-(--border-reading) p-3 text-sm text-(--text-muted)">Memuat profil tersimpan...</p>
      ) : (
        <>
          <section className="reading-surface rounded-3xl border-(--border-reading) p-4">
            <AiProfileForm
              profile={draft}
              onChange={profile => {
                setDraft(profile);
                actions.setTestStatus(null);
                actions.setPickerStatus(null);
              }}
            />
          </section>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={actions.busy || !draft.model.trim()}
              onClick={() => void actions.handleTest()}
              className="clay-btn min-h-11 w-full rounded-2xl px-4 text-sm font-semibold text-(--text-primary) inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {actions.busy ? <Loader2 size={16} className="animate-spin" /> : <Wifi size={16} />}
              Tes Koneksi
            </button>
            {actions.testStatus && (
              <p role={actions.testStatus.ok ? 'status' : 'alert'} className={actions.testStatus.ok ? 'clay-feedback-correct rounded-2xl p-3 text-sm leading-relaxed wrap-break-word' : 'clay-feedback-wrong rounded-2xl p-3 text-sm leading-relaxed wrap-break-word'}>
                {actions.testStatus.ok ? <CheckCircle2 size={16} className="mr-2 inline" /> : <AlertCircle size={16} className="mr-2 inline" />}
                {actions.testStatus.text}
              </p>
            )}
          </div>
          {actions.pickerStatus && (
            <p role={actions.pickerStatus.ok ? 'status' : 'alert'} className={actions.pickerStatus.ok ? 'clay-feedback-correct rounded-2xl p-3 text-sm leading-relaxed wrap-break-word' : 'clay-feedback-wrong rounded-2xl p-3 text-sm leading-relaxed wrap-break-word'}>
              {actions.pickerStatus.text}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              disabled={actions.busy || loading || profiles.length <= 1}
              onClick={() => void actions.handleDelete()}
              className="clay-btn min-h-11 min-w-11 rounded-2xl px-3 text-xs font-semibold text-(--text-primary) inline-flex items-center justify-center gap-1.5 disabled:opacity-45"
            >
              <Trash2 size={15} />
              Hapus
            </button>
            <button
              type="button"
              disabled={actions.busy || loading}
              onClick={() => void actions.handleSave()}
              className="clay-accent min-h-11 flex-1 rounded-2xl px-4 text-sm font-semibold text-white disabled:opacity-50"
            >
              {actions.busy ? 'Menyimpan...' : 'Simpan Profil'}
            </button>
          </div>
        </>
      )}
    </BottomSheet>
  );
}
