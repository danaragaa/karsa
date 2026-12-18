import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Snackbar } from './components/clay/Snackbar';
import { DesktopNavSidebar } from './components/layout/DesktopNavSidebar';
import { useAndroidBridge } from './hooks/useAndroidBridge';
import DashboardPage from './pages/dashboard';
import { initCloudSyncEngine } from './utils/cloud-sync-engine';

const DESKTOP_SIDEBAR_ROUTES = new Set([
  '/',
  '/materi',
  '/generate',
  '/error-bank',
  '/history',
  '/tryout-builder',
  '/settings',
]);

function shouldShowDesktopSidebar(pathname: string): boolean {
  return DESKTOP_SIDEBAR_ROUTES.has(pathname) || pathname.startsWith('/result/');
}

const QuizPage = lazy(() => import('./pages/quiz'));
const ResultPage = lazy(() => import('./pages/result'));
const ErrorBankPage = lazy(() => import('./pages/error-bank'));
const MateriPage = lazy(() => import('./pages/materi'));
const GeneratePage = lazy(() => import('./pages/generate'));
const TryoutBuilderPage = lazy(() => import('./pages/tryout-builder'));
const HistoryPage = lazy(() => import('./pages/history'));
const SettingsPage = lazy(() => import('./pages/settings'));

function RouteFallback({ label }: { label: string }) {
  return (
    <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex items-center justify-center">
      <div className="clay-card p-6 w-full text-center">
        <p className="text-sm font-medium text-[#7B84A6]">{label}</p>
      </div>
    </main>
  );
}

function QuizRouteWrapper() {
  const location = useLocation();
  return (
    <Suspense fallback={<RouteFallback label="Memuat soal" />}>
      <QuizPage key={location.search} />
    </Suspense>
  );
}

function AppRoutes() {
  const location = useLocation();
  const showDesktopSidebar = shouldShowDesktopSidebar(location.pathname);
  const [exitNotice, setExitNotice] = useState<string | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  const handleExitPrompt = useCallback(() => {
    setExitNotice('Tekan sekali lagi untuk keluar');
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
    }
    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      setExitNotice(null);
    }, 2000);
  }, []);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  useAndroidBridge(handleExitPrompt);

  useEffect(() => initCloudSyncEngine(), []);

  return (
    <>
      <div className={showDesktopSidebar ? 'lg:flex lg:min-h-dvh' : undefined}>
        {showDesktopSidebar && <DesktopNavSidebar />}
        <div className={showDesktopSidebar ? 'lg:flex-1 lg:min-w-0' : undefined}>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/quiz" element={<QuizRouteWrapper />} />
            <Route
              path="/result/:sessionId"
              element={
                <Suspense fallback={<RouteFallback label="Memuat hasil evaluasi" />}>
                  <ResultPage />
                </Suspense>
              }
            />
            <Route
              path="/error-bank"
              element={
                <Suspense fallback={<RouteFallback label="Memuat Ulasan Soal" />}>
                  <ErrorBankPage />
                </Suspense>
              }
            />
            <Route
              path="/materi"
              element={
                <Suspense fallback={<RouteFallback label="Memuat peta materi" />}>
                  <MateriPage />
                </Suspense>
              }
            />
            <Route
              path="/generate"
              element={
                <Suspense fallback={<RouteFallback label="Memuat Buat Soal" />}>
                  <GeneratePage />
                </Suspense>
              }
            />
            <Route
              path="/tryout-builder"
              element={
                <Suspense fallback={<RouteFallback label="Memuat Susun Try Out" />}>
                  <TryoutBuilderPage />
                </Suspense>
              }
            />
            <Route
              path="/history"
              element={
                <Suspense fallback={<RouteFallback label="Memuat Perkembangan & Riwayat" />}>
                  <HistoryPage />
                </Suspense>
              }
            />
            <Route
              path="/settings"
              element={
                <Suspense fallback={<RouteFallback label="Memuat Pengaturan & Cloud" />}>
                  <SettingsPage />
                </Suspense>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
      <Snackbar message={exitNotice} hasBottomNav />
    </>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  );
}
