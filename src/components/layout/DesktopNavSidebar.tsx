import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Cloud,
  HardDriveDownload,
  LayoutGrid,
  Palette,
  RotateCcw,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { db, initAndSeedDb } from '../../db/database';
import { countDueErrors } from '../../utils/srs-scheduler';
import { AppearanceModal } from '../clay/AppearanceModal';
import { KarsaBrandMark } from '../clay/KarsaBrandMark';
import { Snackbar } from '../clay/Snackbar';
import { SyncStatusPill } from './SyncStatusPill';

const BackupRestoreModal = lazy(() => import('../clay/BackupRestoreModal'));

const SIDEBAR_ITEMS: readonly {
  path: string;
  label: string;
  Icon: LucideIcon;
}[] = [
  { path: '/', label: 'Beranda', Icon: LayoutGrid },
  { path: '/materi', label: 'Materi', Icon: BookOpen },
  { path: '/generate', label: 'Buat Soal', Icon: Sparkles },
  { path: '/error-bank', label: 'Ulasan', Icon: RotateCcw },
  { path: '/history', label: 'Perkembangan & Riwayat', Icon: BarChart3 },
];

export function DesktopNavSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [dueErrorCount, setDueErrorCount] = useState(0);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadDueCount = useCallback(async () => {
    try {
      await initAndSeedDb();
      const errors = await db.errorBank.toArray();
      setDueErrorCount(countDueErrors(errors));
    } catch {
      // Keep previous count if local DB is temporarily busy.
    }
  }, []);

  useEffect(() => {
    let active = true;
    initAndSeedDb()
      .then(() => db.errorBank.toArray())
      .then((errors) => {
        if (active) setDueErrorCount(countDueErrors(errors));
      })
      .catch(() => {});

    const onDataRestored = () => {
      void loadDueCount();
    };
    window.addEventListener('karsa:data-restored', onDataRestored);
    window.addEventListener('karsa:cloud-updated', onDataRestored);
    return () => {
      active = false;
      window.removeEventListener('karsa:data-restored', onDataRestored);
      window.removeEventListener('karsa:cloud-updated', onDataRestored);
    };
  }, [location.pathname, loadDueCount]);

  useEffect(() => {
    if (!notice) return;
    const timerId = window.setTimeout(() => setNotice(null), 2800);
    return () => window.clearTimeout(timerId);
  }, [notice]);

  const handleNavClick = (path: string, isActive: boolean) => {
    if (isActive) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    navigate(path);
  };

  return (
    <>
      <aside
        aria-label="Navigasi utama desktop"
        className="hidden lg:flex lg:w-64 lg:flex-col lg:sticky lg:top-0 lg:h-dvh lg:shrink-0 p-4 gap-3"
      >
        <div className="clay-card rounded-3xl p-4 shrink-0">
          <KarsaBrandMark variant="sidebar" />
        </div>

        <nav
          aria-label="Menu samping"
          className="clay-card rounded-3xl p-3 flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col gap-2"
        >
          {SIDEBAR_ITEMS.map(({ path, label, Icon }) => {
            const isActive = location.pathname === path;
            const showBadge = path === '/error-bank' && dueErrorCount > 0;
            return (
              <button
                key={path}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavClick(path, isActive)}
                className={`min-h-11 w-full px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-xs font-semibold text-left ${
                  isActive ? 'clay-accent text-white' : 'clay-btn text-[#1D2042]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    size={17}
                    strokeWidth={isActive ? 2.15 : 1.85}
                    className={isActive ? 'text-white shrink-0' : 'text-[#5D6BFF] shrink-0'}
                  />
                  <span className="wrap-break-word leading-snug">{label}</span>
                </span>
                {showBadge && (
                  <span
                    className={`min-w-5 h-5 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums shrink-0 ${
                      isActive ? 'bg-white text-[#5D6BFF]' : 'bg-[#DC2626] text-white'
                    }`}
                  >
                    {dueErrorCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="clay-card rounded-3xl p-3 flex flex-col gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className={`min-h-11 w-full px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-xs font-semibold text-left ${
              location.pathname === '/settings' ? 'clay-accent text-white' : 'clay-btn text-[#1D2042]'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Cloud
                size={16}
                strokeWidth={2}
                className={location.pathname === '/settings' ? 'text-white shrink-0' : 'text-[#5D6BFF] shrink-0'}
              />
              <span className="wrap-break-word leading-snug">Sinkronisasi Cloud</span>
            </span>
            <SyncStatusPill compact />
          </button>
          <button
            type="button"
            onClick={() => setAppearanceOpen(true)}
            className="clay-btn min-h-11 w-full px-3.5 py-2.5 rounded-2xl flex items-center gap-2.5 text-xs font-semibold text-[#1D2042] text-left"
          >
            <Palette size={16} strokeWidth={2} className="text-[#5D6BFF] shrink-0" />
            <span>Ganti Tema</span>
          </button>
          <button
            type="button"
            onClick={() => setBackupOpen(true)}
            className="clay-btn min-h-11 w-full px-3.5 py-2.5 rounded-2xl flex items-center gap-2.5 text-xs font-semibold text-[#1D2042] text-left"
          >
            <HardDriveDownload size={16} strokeWidth={2} className="text-[#5D6BFF] shrink-0" />
            <span className="wrap-break-word leading-snug">Cadangkan / Pulihkan Data</span>
          </button>
        </div>
      </aside>

      {appearanceOpen && <AppearanceModal onClose={() => setAppearanceOpen(false)} />}

      {backupOpen && (
        <Suspense fallback={null}>
          <BackupRestoreModal
            onRestored={async (msg) => {
              setBackupOpen(false);
              await loadDueCount();
              window.dispatchEvent(new CustomEvent('karsa:data-restored', { detail: msg }));
              setNotice(msg);
            }}
            onClose={() => setBackupOpen(false)}
          />
        </Suspense>
      )}

      <Snackbar message={notice} />
    </>
  );
}
