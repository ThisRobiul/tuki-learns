import { useEffect, useRef, useState } from 'react';
import { registerWorkerLifecycle } from './pwaLifecycle';
interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}
export function usePwa() {
  const [online, setOnline] = useState(navigator.onLine);
  const [ready, setReady] = useState(false);
  const [preparationError, setPreparationError] = useState(false);
  const [update, setUpdate] = useState<ServiceWorker | null>(null);
  const [install, setInstall] = useState<InstallPrompt | null>(null);
  const activeWorker = useRef<ServiceWorker | null>(null);
  const stopReloadListener = useRef<(() => void) | null>(null);
  const [audioProgress, setAudioProgress] = useState<{
    done: number;
    total: number;
    failed: number;
    running: boolean;
  } | null>(null);
  useEffect(() => {
    const change = () => setOnline(navigator.onLine);
    window.addEventListener('online', change);
    window.addEventListener('offline', change);
    const prompt = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallPrompt);
    };
    window.addEventListener('beforeinstallprompt', prompt);
    const installed = () => setInstall(null);
    window.addEventListener('appinstalled', installed);
    return () => {
      window.removeEventListener('online', change);
      window.removeEventListener('offline', change);
      window.removeEventListener('beforeinstallprompt', prompt);
      window.removeEventListener('appinstalled', installed);
    };
  }, []);
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    if (!('serviceWorker' in navigator)) {
      setPreparationError(true);
      return;
    }
    let alive = true;
    const container = navigator.serviceWorker;
    const receive = (event: MessageEvent) => {
      if (event.data?.type === 'AUDIO_PROGRESS' && alive)
        setAudioProgress({
          done: event.data.done,
          total: event.data.total,
          failed: event.data.failed,
          running: !event.data.complete,
        });
    };
    container.addEventListener('message', receive);
    const stopLifecycle = registerWorkerLifecycle(
      container,
      new URL(`${import.meta.env.BASE_URL}sw.js`, location.href).href,
      new URL(import.meta.env.BASE_URL, location.href).href,
      ({ active, update: waiting, preparationError: failed }) => {
        if (!alive) return;
        const changedActive = activeWorker.current !== active;
        activeWorker.current = active;
        setReady(!!active);
        setPreparationError(failed);
        setUpdate(waiting);
        if (active && changedActive) {
          try {
            active.postMessage({ type: 'AUDIO_STATUS' });
          } catch {
            // A handover can invalidate a worker between observation and messaging.
          }
        }
      },
    );
    return () => {
      alive = false;
      stopLifecycle();
      activeWorker.current = null;
      container.removeEventListener('message', receive);
      stopReloadListener.current?.();
      stopReloadListener.current = null;
    };
  }, []);
  const applyUpdate = () => {
    if (!update || update.state !== 'installed') return;
    stopReloadListener.current?.();
    const container = navigator.serviceWorker;
    const reload = () => {
      stopReloadListener.current = null;
      location.reload();
    };
    const stop = () => container.removeEventListener('controllerchange', reload);
    stopReloadListener.current = stop;
    container.addEventListener('controllerchange', reload, { once: true });
    try {
      update.postMessage({ type: 'SKIP_WAITING' });
    } catch {
      stop();
      stopReloadListener.current = null;
      setUpdate(null);
    }
  };
  const installApp = async () => {
    if (!install) return false;
    await install.prompt();
    const result = await install.userChoice;
    setInstall(null);
    return result.outcome === 'accepted';
  };
  const cacheAudio = async () => {
    const worker = activeWorker.current;
    if (!ready || worker?.state !== 'activated') return;
    setAudioProgress({ done: 0, total: 0, failed: 0, running: true });
    try {
      worker.postMessage({ type: 'CACHE_AUDIO' });
    } catch {
      setAudioProgress({ done: 0, total: 0, failed: 1, running: false });
    }
  };
  return {
    online,
    ready,
    preparationError,
    update,
    applyUpdate,
    canInstall: !!install,
    installApp,
    audioProgress,
    cacheAudio,
  };
}
