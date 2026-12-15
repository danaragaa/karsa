import { useCallback, useEffect, useState } from 'react';

export function requestFullscreenSafely(): void {
  if (typeof document === 'undefined' || document.fullscreenElement) return;
  const req = document.documentElement.requestFullscreen;
  if (typeof req === 'function') {
    void req.call(document.documentElement).catch(() => {});
  }
}

export function exitFullscreenSafely(): void {
  if (typeof document === 'undefined' || !document.fullscreenElement) return;
  const exit = document.exitFullscreen;
  if (typeof exit === 'function') {
    void exit.call(document).catch(() => {});
  }
}

export function useFullscreenState() {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false,
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const sync = () => setIsFullscreen(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      exitFullscreenSafely();
    } else {
      requestFullscreenSafely();
    }
  }, []);

  return { isFullscreen, toggleFullscreen };
}
