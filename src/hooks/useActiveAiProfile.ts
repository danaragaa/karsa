import { useEffect, useState } from 'react';
import { getActiveAiProfile, subscribeAiConfig } from '../utils/ai/ai-storage';
import type { AiProviderProfile } from '../utils/ai/ai-types';

export function useActiveAiProfile() {
  const [profile, setProfile] = useState<AiProviderProfile | null>(null);
  const [loadError, setLoadError] = useState('');
  useEffect(() => {
    let revision = 0;
    const refresh = async () => {
      const current = ++revision;
      try {
        const next = await getActiveAiProfile();
        if (revision === current) {
          setProfile(next);
          setLoadError('');
        }
      } catch {
        if (revision === current) {
          setProfile(null);
          setLoadError('Profil AI gagal dibaca dari penyimpanan perangkat.');
        }
      }
    };
    const unsubscribe = subscribeAiConfig(refresh);
    void refresh();
    return () => {
      revision++;
      unsubscribe();
    };
  }, []);
  return { profile, loadError };
}
