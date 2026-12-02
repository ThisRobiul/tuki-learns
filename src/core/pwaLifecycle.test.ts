import { describe, expect, it, vi } from 'vitest';
import {
  observeWorkerLifecycle,
  registerWorkerLifecycle,
  type WorkerPreparation,
} from './pwaLifecycle';

const scope = 'https://example.test/tuki/';
const script = `${scope}sw.js`;

class WorkerDouble extends EventTarget {
  constructor(
    public state: ServiceWorkerState,
    public scriptURL = script,
  ) {
    super();
  }
  get worker() {
    return this as unknown as ServiceWorker;
  }
  transition(state: ServiceWorkerState) {
    this.state = state;
    this.dispatchEvent(new Event('statechange'));
  }
}

class RegistrationDouble extends EventTarget {
  scope = scope;
  active: ServiceWorker | null = null;
  waiting: ServiceWorker | null = null;
  installing: ServiceWorker | null = null;
  get registration() {
    return this as unknown as ServiceWorkerRegistration;
  }
  updateFound(worker: WorkerDouble) {
    this.installing = worker.worker;
    this.dispatchEvent(new Event('updatefound'));
  }
}

const recorder = () => vi.fn<(state: WorkerPreparation) => void>();

describe('service-worker preparation lifecycle', () => {
  it('detects failure of a worker already installing when observation starts', () => {
    const registration = new RegistrationDouble();
    const worker = new WorkerDouble('installing');
    registration.installing = worker.worker;
    const changed = recorder();
    const stop = observeWorkerLifecycle(registration.registration, changed);
    expect(changed).toHaveBeenLastCalledWith({
      active: null,
      update: null,
      preparationError: false,
    });

    // The browser may clear the slot before its queued statechange event fires.
    registration.installing = null;
    worker.transition('redundant');
    expect(changed).toHaveBeenLastCalledWith({
      active: null,
      update: null,
      preparationError: true,
    });
    stop();
  });

  it('recognizes an install that failed before listeners could be attached', () => {
    for (const installing of [null, new WorkerDouble('redundant').worker]) {
      const registration = new RegistrationDouble();
      registration.installing = installing;
      const changed = recorder();
      const stop = observeWorkerLifecycle(registration.registration, changed);
      expect(changed).toHaveBeenLastCalledWith({
        active: null,
        update: null,
        preparationError: true,
      });
      stop();
    }
  });

  it('observes an existing waiting first worker until activation without claiming readiness early', () => {
    const registration = new RegistrationDouble();
    const worker = new WorkerDouble('installed');
    registration.waiting = worker.worker;
    const changed = recorder();
    const stop = observeWorkerLifecycle(registration.registration, changed);
    expect(changed).toHaveBeenLastCalledWith({
      active: null,
      update: null,
      preparationError: false,
    });

    registration.waiting = null;
    registration.active = worker.worker;
    worker.transition('activating');
    expect(changed).toHaveBeenLastCalledWith({
      active: null,
      update: null,
      preparationError: false,
    });
    worker.transition('activated');
    expect(changed).toHaveBeenLastCalledWith({
      active: worker.worker,
      update: null,
      preparationError: false,
    });
    stop();
  });

  it('offers an already waiting update and preserves the working active worker if that update is discarded', () => {
    const registration = new RegistrationDouble();
    const active = new WorkerDouble('activated');
    const waiting = new WorkerDouble('installed');
    registration.active = active.worker;
    registration.waiting = waiting.worker;
    const changed = recorder();
    const stop = observeWorkerLifecycle(registration.registration, changed);
    expect(changed).toHaveBeenLastCalledWith({
      active: active.worker,
      update: waiting.worker,
      preparationError: false,
    });

    registration.waiting = null;
    waiting.transition('redundant');
    expect(changed).toHaveBeenLastCalledWith({
      active: active.worker,
      update: null,
      preparationError: false,
    });
    expect(changed.mock.calls.some(([state]) => state.preparationError)).toBe(false);
    stop();
  });

  it('watches future updates once and does not mark a healthy existing app unavailable when a new install fails', () => {
    const registration = new RegistrationDouble();
    const active = new WorkerDouble('activated');
    const update = new WorkerDouble('installing');
    registration.active = active.worker;
    const changed = recorder();
    const stop = observeWorkerLifecycle(registration.registration, changed);
    const subscribe = vi.spyOn(update, 'addEventListener');
    registration.updateFound(update);
    registration.dispatchEvent(new Event('updatefound'));
    expect(subscribe).toHaveBeenCalledTimes(1);

    registration.installing = null;
    update.transition('redundant');
    expect(changed).toHaveBeenLastCalledWith({
      active: active.worker,
      update: null,
      preparationError: false,
    });
    expect(changed.mock.calls.some(([state]) => state.preparationError)).toBe(false);
    stop();
  });

  it('clears an initial failure when a later worker installs and activates successfully', () => {
    const registration = new RegistrationDouble();
    const changed = recorder();
    const stop = observeWorkerLifecycle(registration.registration, changed);
    expect(changed.mock.calls.at(-1)![0].preparationError).toBe(true);

    const retry = new WorkerDouble('installing');
    registration.updateFound(retry);
    expect(changed.mock.calls.at(-1)![0].preparationError).toBe(false);
    registration.installing = null;
    registration.active = retry.worker;
    retry.transition('activated');
    expect(changed).toHaveBeenLastCalledWith({
      active: retry.worker,
      update: null,
      preparationError: false,
    });
    stop();
  });

  it('removes registration and worker listeners on cleanup', () => {
    const registration = new RegistrationDouble();
    const workers = [
      new WorkerDouble('activated'),
      new WorkerDouble('installed'),
      new WorkerDouble('installing'),
    ];
    [registration.active, registration.waiting, registration.installing] = workers.map(
      (worker) => worker.worker,
    );
    const removeRegistration = vi.spyOn(registration, 'removeEventListener');
    const removed = workers.map((worker) => vi.spyOn(worker, 'removeEventListener'));
    const changed = recorder();
    const stop = observeWorkerLifecycle(registration.registration, changed);
    stop();
    expect(removeRegistration).toHaveBeenCalledWith('updatefound', expect.any(Function));
    for (const remove of removed)
      expect(remove).toHaveBeenCalledWith('statechange', expect.any(Function));
    changed.mockClear();
    for (const worker of workers) worker.transition('redundant');
    registration.updateFound(new WorkerDouble('installing'));
    expect(changed).not.toHaveBeenCalled();
  });
});

describe('registration startup and rejection', () => {
  it('reports initial installation failure even though ready would remain pending forever', async () => {
    const registration = new RegistrationDouble();
    const worker = new WorkerDouble('installing');
    registration.installing = worker.worker;
    const readyRead = vi.fn(() => new Promise<ServiceWorkerRegistration>(() => {}));
    const container = {
      controller: null,
      register: vi.fn().mockResolvedValue(registration.registration),
      getRegistration: vi.fn(),
      get ready() {
        return readyRead();
      },
    };
    const changed = recorder();
    const stop = registerWorkerLifecycle(
      container as unknown as ServiceWorkerContainer,
      script,
      scope,
      changed,
    );
    await vi.waitFor(() => expect(changed).toHaveBeenCalled());
    registration.installing = null;
    worker.transition('redundant');
    expect(changed.mock.calls.at(-1)![0].preparationError).toBe(true);
    expect(readyRead).not.toHaveBeenCalled();
    stop();
  });

  it('recovers the existing healthy registration when checking for a newer script rejects', async () => {
    const registration = new RegistrationDouble();
    const active = new WorkerDouble('activated');
    registration.active = active.worker;
    const container = {
      controller: null,
      register: vi.fn().mockRejectedValue(new Error('Update fetch failed')),
      getRegistration: vi.fn().mockResolvedValue(registration.registration),
    };
    const changed = recorder();
    const stop = registerWorkerLifecycle(
      container as unknown as ServiceWorkerContainer,
      script,
      scope,
      changed,
    );
    await vi.waitFor(() =>
      expect(changed).toHaveBeenLastCalledWith({
        active: active.worker,
        update: null,
        preparationError: false,
      }),
    );
    expect(changed.mock.calls.some(([state]) => state.preparationError)).toBe(false);
    stop();
  });

  it('keeps a matching live controller ready when both registration and lookup fail', async () => {
    const active = new WorkerDouble('activated');
    const container = {
      controller: active.worker,
      register: vi.fn().mockRejectedValue(new Error('Update unavailable')),
      getRegistration: vi.fn().mockRejectedValue(new Error('Lookup unavailable')),
    };
    const changed = recorder();
    const stop = registerWorkerLifecycle(
      container as unknown as ServiceWorkerContainer,
      script,
      scope,
      changed,
    );
    await vi.waitFor(() => expect(changed.mock.calls.length).toBe(2));
    expect(
      changed.mock.calls.every(
        ([state]) => state.active === active.worker && !state.preparationError,
      ),
    ).toBe(true);
    stop();
  });

  it('reports a genuine registration failure without mistaking another app controller for this app', async () => {
    const container = {
      controller: new WorkerDouble('activated', 'https://example.test/other/sw.js').worker,
      register: vi.fn().mockRejectedValue(new Error('Initial registration failed')),
      getRegistration: vi.fn().mockResolvedValue(undefined),
    };
    const changed = recorder();
    const stop = registerWorkerLifecycle(
      container as unknown as ServiceWorkerContainer,
      script,
      scope,
      changed,
    );
    await vi.waitFor(() =>
      expect(changed).toHaveBeenLastCalledWith({
        active: null,
        update: null,
        preparationError: true,
      }),
    );
    stop();
  });

  it('does not attach listeners or emit status when register resolves after cleanup', async () => {
    const registration = new RegistrationDouble();
    registration.installing = new WorkerDouble('installing').worker;
    let resolveRegistration!: (registration: ServiceWorkerRegistration) => void;
    const pending = new Promise<ServiceWorkerRegistration>((resolve) => {
      resolveRegistration = resolve;
    });
    const container = {
      controller: null,
      register: vi.fn(() => pending),
      getRegistration: vi.fn(),
    };
    const subscribe = vi.spyOn(registration, 'addEventListener');
    const changed = recorder();
    const stop = registerWorkerLifecycle(
      container as unknown as ServiceWorkerContainer,
      script,
      scope,
      changed,
    );
    stop();
    resolveRegistration(registration.registration);
    await pending;
    expect(subscribe).not.toHaveBeenCalled();
    expect(changed).not.toHaveBeenCalled();
  });
});
