import { Suspense, lazy } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import DashboardPage from './pages/dashboard';

const QuizPage = lazy(() => import('./pages/quiz'));

function QuizRouteWrapper() {
  const location = useLocation();
  return (
    <Suspense
      fallback={
        <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex items-center justify-center">
          <div className="clay-card p-6 w-full text-center">
            <p className="text-sm font-medium text-[#7B84A6]">Memuat soal...</p>
          </div>
        </main>
      }
    >
      <QuizPage key={location.search} />
    </Suspense>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/quiz" element={<QuizRouteWrapper />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
