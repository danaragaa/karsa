import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { StatusBar } from '@capacitor/status-bar';
import { getAppearancePrefs } from '../utils/appearance';
import { syncNativeStatusBar } from './useAppearance';

const backHandlerStack: Array<() => void> = [];

export function useHardwareBackHandler(enabled: boolean, onBack: () => void): void {
  const handlerRef = useRef(onBack);

  useEffect(() => {
    handlerRef.current = onBack;
  });

  useEffect(() => {
    if (!enabled) return;
    const entry = () => handlerRef.current();
    backHandlerStack.push(entry);
    return () => {
      const idx = backHandlerStack.indexOf(entry);
      if (idx !== -1) backHandlerStack.splice(idx, 1);
    };
  }, [enabled]);
}

const EXIT_DOUBLE_TAP_MS = 2000;

export function useAndroidBridge(onExitPrompt?: () => void): void {
  const location = useLocation();
  const navigate = useNavigate();

  const pathnameRef = useRef(location.pathname);
  const navigateRef = useRef(navigate);
  const onExitPromptRef = useRef(onExitPrompt);
  const lastRootBackAtRef = useRef(0);

  useEffect(() => {
    pathnameRef.current = location.pathname;
    navigateRef.current = navigate;
    onExitPromptRef.current = onExitPrompt;
    if (location.pathname !== '/') {
      lastRootBackAtRef.current = 0;
    }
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
    syncNativeStatusBar(getAppearancePrefs().readingTheme);

    let cancelled = false;
    let listenerHandle: PluginListenerHandle | null = null;

    void CapacitorApp.addListener('backButton', () => {
      if (backHandlerStack.length > 0) {
        backHandlerStack[backHandlerStack.length - 1]();
        return;
      }

      if (pathnameRef.current === '/') {
        const now = Date.now();
        if (now - lastRootBackAtRef.current < EXIT_DOUBLE_TAP_MS) {
          lastRootBackAtRef.current = 0;
          void CapacitorApp.exitApp();
        } else {
          lastRootBackAtRef.current = now;
          onExitPromptRef.current?.();
        }
      } else {
        lastRootBackAtRef.current = 0;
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
