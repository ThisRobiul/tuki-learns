export interface WorkerPreparation {
  active: ServiceWorker | null;
  update: ServiceWorker | null;
  preparationError: boolean;
}

/** Observe existing slots as well as future updatefound events. */
export function observeWorkerLifecycle(
  registration: ServiceWorkerRegistration,
  onChange: (state: WorkerPreparation) => void,
): () => void {
  let disposed = false;
  let previous: WorkerPreparation | undefined;
  const watched = new Map<ServiceWorker, () => void>();

  const refresh = () => {
    if (disposed) return;
    const workers = [registration.active, registration.waiting, registration.installing].filter(
      (worker): worker is ServiceWorker => !!worker,
    );
    for (const worker of workers) {
      if (watched.has(worker) || worker.state === 'redundant') continue;
      worker.addEventListener('statechange', refresh);
      watched.set(worker, refresh);
    }

    const active = registration.active?.state === 'activated' ? registration.active : null;
    const update =
      active && registration.waiting?.state === 'installed' ? registration.waiting : null;
    const state: WorkerPreparation = {
      active,
      update,
      preparationError: !workers.some((worker) => worker.state !== 'redundant'),
    };
    if (
      !previous ||
      previous.active !== state.active ||
      previous.update !== state.update ||
      previous.preparationError !== state.preparationError
    ) {
      previous = state;
      onChange(state);
    }

    for (const [worker, listener] of watched) {
      if (worker.state === 'redundant') {
        worker.removeEventListener('statechange', listener);
        watched.delete(worker);
      }
    }
  };

  registration.addEventListener('updatefound', refresh);
  refresh();
  return () => {
    disposed = true;
    registration.removeEventListener('updatefound', refresh);
    for (const [worker, listener] of watched) worker.removeEventListener('statechange', listener);
    watched.clear();
  };
}

/**
 * `ready` never rejects, even when the initial install fails. Observe terminal
 * worker states instead: https://w3c.github.io/ServiceWorker/#navigator-service-worker-ready
 */
export function registerWorkerLifecycle(
  container: ServiceWorkerContainer,
  scriptUrl: string,
  scopeUrl: string,
  onChange: (state: WorkerPreparation) => void,
): () => void {
  let alive = true;
  let stopObserving: (() => void) | undefined;
  const ownActiveController = () => {
    const worker = container.controller;
    return worker?.state === 'activated' && worker.scriptURL === scriptUrl ? worker : null;
  };
  const report = (state: WorkerPreparation) => {
    if (!alive) return;
    // A failed update must not erase readiness of this app's working controller.
    const active = state.active ?? ownActiveController();
    onChange({ ...state, active, preparationError: active ? false : state.preparationError });
  };
  const observe = (registration: ServiceWorkerRegistration) => {
    if (!alive) return;
    stopObserving?.();
    stopObserving = observeWorkerLifecycle(registration, report);
  };
  const current = ownActiveController();
  if (current) report({ active: current, update: null, preparationError: false });

  void (async () => {
    try {
      observe(await container.register(scriptUrl, { scope: scopeUrl }));
    } catch {
      if (!alive) return;
      // Register can reject while checking for an update to a healthy registration.
      try {
        const existing = await container.getRegistration(scopeUrl);
        if (!alive) return;
        if (existing?.scope === scopeUrl) {
          observe(existing);
          return;
        }
      } catch {
        // A matching live controller can still serve the current app.
      }
      report({ active: null, update: null, preparationError: true });
    }
  })();

  return () => {
    alive = false;
    stopObserving?.();
  };
}
