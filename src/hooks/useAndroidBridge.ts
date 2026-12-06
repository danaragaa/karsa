import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

const HARDWARE_BACK_EVENT = 'karsa:hardware-back';

export function useHardwareBackHandler(enabled: boolean, onBack: () => void): void {
  const handlerRef = useRef(onBack);

  useEffect(() => {
    handlerRef.current = onBack;
  });

  useEffect(() => {
    if (!enabled) return;
    const listener = (event: Event) => {
      event.preventDefault();
      handlerRef.current();
    };
    window.addEventListener(HARDWARE_BACK_EVENT, listener);
    return () => window.removeEventListener(HARDWARE_BACK_EVENT, listener);
  }, [enabled]);
}

export function useAndroidBridge(): void {
  const location = useLocation();
  const navigate = useNavigate();

  const pathnameRef = useRef(location.pathname);
  const navigateRef = useRef(navigate);

  useEffect(() => {
    pathnameRef.current = location.pathname;
    navigateRef.current = navigate;
  });

  useEffect(() => {
    const handleContextMenu = (event: MouseEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest('input, textarea, [contenteditable="true"], .allow-select')
      ) {
        return;
      }
      event.preventDefault();
    };
    document.addEventListener('contextmenu', handleContextMenu);
    return () => document.removeEventListener('contextmenu', handleContextMenu);
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    void StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
    void StatusBar.setStyle({ style: Style.Light }).catch(() => {});
    void StatusBar.setBackgroundColor({ color: '#E4E9F7' }).catch(() => {});

    let cancelled = false;
    let listenerHandle: PluginListenerHandle | null = null;

    void CapacitorApp.addListener('backButton', () => {
      const notIntercepted = window.dispatchEvent(
        new CustomEvent(HARDWARE_BACK_EVENT, { cancelable: true }),
      );
      if (!notIntercepted) return;

      if (pathnameRef.current === '/') {
        void CapacitorApp.exitApp();
      } else {
        navigateRef.current('/', { replace: true });
      }
    }).then((handle) => {
      if (cancelled) {
        void handle.remove();
        return;
      }
      listenerHandle = handle;
    });

    return () => {
      cancelled = true;
      if (listenerHandle) {
        void listenerHandle.remove();
        listenerHandle = null;
      }
    };
  }, []);
}
