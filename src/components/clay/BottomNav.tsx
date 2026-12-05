import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, LayoutGrid, RotateCcw, Sparkles } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'home' | 'materi' | 'error-bank';
  errorCount: number;
}

export function BottomNav({ activeTab, errorCount }: BottomNavProps) {
  const navigate = useNavigate();
  const [generatorNoticeVisible, setGeneratorNoticeVisible] = useState(false);

  useEffect(() => {
    if (!generatorNoticeVisible) return;
    const timerId = window.setTimeout(() => {
      setGeneratorNoticeVisible(false);
    }, 2500);
    return () => window.clearTimeout(timerId);
  }, [generatorNoticeVisible]);

  const isHome = activeTab === 'home';
  const isMateri = activeTab === 'materi';
  const isErrorBank = activeTab === 'error-bank';
  const labelClass =
    'text-[10.5px] sm:text-[11px] font-semibold whitespace-nowrap leading-tight tracking-tight';

  const handleNavClick = (isCurrent: boolean, path: string) => {
    if (isCurrent) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    navigate(path);
  };

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-30 pointer-events-none"
    >
      <div className="max-w-md mx-auto px-3 sm:px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex flex-col gap-2">
        {generatorNoticeVisible && (
          <div
            role="status"
            className="reading-surface px-3.5 py-2 text-center text-xs font-medium text-[#1D2042] pointer-events-auto"
          >
            Generator soal hadir di tahap berikutnya
          </div>
        )}

        <div className="clay-card px-2 py-2 grid grid-cols-4 gap-1 items-center pointer-events-auto">
          <button
            type="button"
            aria-current={isHome ? 'page' : undefined}
            onClick={() => handleNavClick(isHome, '/')}
            className={`py-1.5 flex flex-col items-center justify-center gap-1 min-w-0 ${
              isHome ? 'text-[#5D6BFF]' : 'text-[#7B84A6]'
            }`}
          >
            <span className="h-7 flex items-center justify-center">
              <LayoutGrid size={18} strokeWidth={1.75} />
            </span>
            <span className={labelClass}>Beranda</span>
          </button>

          <button
            type="button"
            aria-current={isMateri ? 'page' : undefined}
            onClick={() => handleNavClick(isMateri, '/materi')}
            className={`py-1.5 flex flex-col items-center justify-center gap-1 min-w-0 ${
              isMateri ? 'text-[#5D6BFF]' : 'text-[#7B84A6]'
            }`}
          >
            <span className="h-7 flex items-center justify-center">
              <BookOpen size={18} strokeWidth={1.75} />
            </span>
            <span className={labelClass}>Materi</span>
          </button>

          <button
            type="button"
            onClick={() => setGeneratorNoticeVisible(true)}
            aria-label="Buat Soal"
            className="py-1.5 flex flex-col items-center justify-center gap-1 min-w-0 text-[#1D2042]"
          >
            <span className="clay-pill-accent w-7 h-7 rounded-xl flex items-center justify-center text-white">
              <Sparkles size={15} strokeWidth={1.75} />
            </span>
            <span className={labelClass}>Buat Soal</span>
          </button>

          <button
            type="button"
            aria-current={isErrorBank ? 'page' : undefined}
            onClick={() => handleNavClick(isErrorBank, '/error-bank')}
            className={`py-1.5 flex flex-col items-center justify-center gap-1 min-w-0 relative ${
              isErrorBank ? 'text-[#5D6BFF]' : 'text-[#7B84A6]'
            }`}
          >
            <span className="h-7 flex items-center justify-center">
              <span className="relative inline-flex">
                <RotateCcw size={18} strokeWidth={1.75} />
                {errorCount > 0 && (
                  <span className="absolute -top-2 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-[#DC2626] text-[10px] font-semibold text-white flex items-center justify-center tabular-nums">
                    {errorCount}
                  </span>
                )}
              </span>
            </span>
            <span className={labelClass}>Error Bank</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
