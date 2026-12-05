import { useNavigate } from 'react-router-dom';
import { LayoutGrid, Play, RotateCcw } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'home' | 'error-bank';
  activePackageId?: string;
  errorCount: number;
}

export function BottomNav({
  activeTab,
  activePackageId,
  errorCount,
}: BottomNavProps) {
  const navigate = useNavigate();
  const quizHref = activePackageId
    ? `/quiz?packageId=${encodeURIComponent(activePackageId)}`
    : '/quiz';
  const isHome = activeTab === 'home';
  const isErrorBank = activeTab === 'error-bank';

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-30 pointer-events-none"
    >
      <div className="max-w-md mx-auto px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="clay-card px-4 py-2 grid grid-cols-3 items-center pointer-events-auto">
          <button
            type="button"
            aria-current={isHome ? 'page' : undefined}
            onClick={() =>
              isHome
                ? window.scrollTo({ top: 0, behavior: 'smooth' })
                : navigate('/')
            }
            className={`py-2 flex flex-col items-center gap-1 ${
              isHome ? 'text-[#5D6BFF]' : 'text-[#7B84A6]'
            }`}
          >
            <LayoutGrid size={18} strokeWidth={1.75} />
            <span className="text-[11px] font-semibold">Beranda</span>
          </button>

          <div className="flex flex-col items-center -mt-6">
            <button
              type="button"
              onClick={() => navigate(quizHref)}
              aria-label="Mulai Latihan"
              className="clay-accent w-12 h-12 rounded-2xl flex items-center justify-center text-white"
            >
              <Play size={18} strokeWidth={1.75} />
            </button>
            <span className="mt-1 text-[11px] font-semibold text-[#1D2042]">
              Latihan
            </span>
          </div>

          <button
            type="button"
            aria-current={isErrorBank ? 'page' : undefined}
            onClick={() =>
              isErrorBank
                ? window.scrollTo({ top: 0, behavior: 'smooth' })
                : navigate('/error-bank')
            }
            className={`py-2 flex flex-col items-center gap-1 relative ${
              isErrorBank ? 'text-[#5D6BFF]' : 'text-[#7B84A6]'
            }`}
          >
            <span className="relative inline-flex">
              <RotateCcw size={18} strokeWidth={1.75} />
              {errorCount > 0 && (
                <span className="absolute -top-2 -right-2 min-w-4 h-4 px-1 rounded-full bg-[#DC2626] text-[10px] font-semibold text-white flex items-center justify-center tabular-nums">
                  {errorCount}
                </span>
              )}
            </span>
            <span className="text-[11px] font-semibold">Error Bank</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
