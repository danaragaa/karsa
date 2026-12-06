import { useNavigate } from 'react-router-dom';
import { BookOpen, LayoutGrid, RotateCcw, Sparkles } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'home' | 'materi' | 'generate' | 'error-bank';
  errorCount: number;
}

const NAV_ITEMS: readonly {
  id: BottomNavProps['activeTab'];
  label: string;
  path: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: 'home', label: 'Beranda', path: '/', icon: LayoutGrid },
  { id: 'materi', label: 'Materi', path: '/materi', icon: BookOpen },
  { id: 'generate', label: 'Buat Soal', path: '/generate', icon: Sparkles },
  { id: 'error-bank', label: 'Error Bank', path: '/error-bank', icon: RotateCcw },
];

export function BottomNav({ activeTab, errorCount }: BottomNavProps) {
  const navigate = useNavigate();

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
      className="fixed inset-x-0 bottom-0 z-30 nav-clay-surface rounded-t-[24px]"
    >
      <div className="max-w-md mx-auto grid grid-cols-4 px-2 pb-[env(safe-area-inset-bottom)]">
        {NAV_ITEMS.map(({ id, label, path, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => handleNavClick(isActive, path)}
              className="min-h-[64px] py-2 flex flex-col items-center justify-center gap-1 min-w-0 active:scale-95 transition-transform"
            >
              <span
                className={`w-14 h-8 rounded-2xl flex items-center justify-center transition-all ${
                  isActive ? 'clay-pill-accent text-white' : 'text-[#7B84A6]'
                }`}
              >
                <span className="relative inline-flex">
                  <Icon
                    size={19}
                    strokeWidth={isActive ? 2.15 : 1.8}
                  />
                  {id === 'error-bank' && errorCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-[#DC2626] text-[10px] font-semibold text-white flex items-center justify-center tabular-nums">
                      {errorCount}
                    </span>
                  )}
                </span>
              </span>
              <span
                className={`text-[11px] whitespace-nowrap leading-none ${
                  isActive
                    ? 'font-bold text-[#1D2042]'
                    : 'font-medium text-[#7B84A6]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
