import { useNavigate } from 'react-router-dom';
import { AppTopBar } from '../components/clay/AppTopBar';
import { ManualBackupSection } from '../components/clay/ManualBackupSection';
import { CloudSyncCard } from '../components/settings/CloudSyncCard';

export default function SettingsPage() {
  const navigate = useNavigate();

  return (
    <div className="max-w-md lg:max-w-5xl mx-auto min-h-dvh pb-24 lg:pb-8 px-4 pt-4">
      <AppTopBar
        title="Pengaturan & Sinkronisasi"
        subtitle="Cloud Real-Time Lintas Perangkat & Cadangan JSON"
        onBack={() => navigate('/')}
      />
      <main className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7">
          <CloudSyncCard />
        </div>
        <div className="lg:col-span-5">
          <ManualBackupSection />
        </div>
      </main>
    </div>
  );
}
