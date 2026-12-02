import type { AppState, ProgressRepository } from './progress';

export type StateUpdate = AppState | ((state: AppState) => AppState);
type Lock = (task: () => void) => Promise<unknown>;
type Operation = (state: AppState) => AppState;

/** Apply edits to the newest persisted state, never to an old tab-wide snapshot. */
export function createProgressController(repository: ProgressRepository, lock?: Lock) {
  let current = repository.load();
  let failed = false;
  let unsaved: Operation[] = [];
  let sequence = 0;
  let pending = 0;
  let queue = Promise.resolve();
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());
  const withLocalProfile = (next: AppState) => ({
    ...next,
    activeProfile: next.profiles.some((p) => p.id === current.activeProfile)
      ? current.activeProfile
      : next.activeProfile,
  });
  function dispatch(update: StateUpdate) {
    const apply = typeof update === 'function' ? update : () => update;
    let optimistic: AppState;
    try {
      optimistic = apply(current);
    } catch {
      failed = true;
      notify();
      return queue;
    }
    const order = ++sequence;
    current = optimistic;
    pending++;
    notify();
    const commit = () => {
      // A confirmed backup intentionally replaces earlier local edits. Functional
      // edits must instead be replayed over fresh storage, including after failure.
      const operations = typeof update === 'function' ? [...unsaved, apply] : [apply];
      let resolved: AppState | undefined;
      try {
        let next = withLocalProfile(repository.load());
        const valid: Operation[] = [];
        let invalid = false;
        for (const operation of operations) {
          try {
            next = operation(next);
            valid.push(operation);
          } catch {
            // The state may have changed since the optimistic call. Do not keep
            // retrying a now-invalid edit or block unrelated future updates.
            invalid = true;
          }
        }
        resolved = next;
        unsaved = valid;
        const saved = valid.length === 0 || repository.save(next);
        if (saved) unsaved = [];
        failed = invalid || !saved;
      } catch {
        // A throwing repository has the same retry semantics as a failed save.
        if (!resolved) unsaved = operations;
        failed = true;
      } finally {
        pending--;
        if (order === sequence && resolved) current = resolved;
        notify();
      }
    };
    queue = queue.then(async () => {
      let ran = false;
      const once = () => {
        if (!ran) {
          ran = true;
          commit();
        }
      };
      try {
        if (lock) await lock(once);
        else once();
      } catch {
        if (!ran) once();
      }
    });
    return queue;
  }
  return {
    snapshot: () => current,
    storageFailed: () => failed,
    dispatch,
    settled: () => queue,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    acceptExternal(next: AppState) {
      if (pending || unsaved.length) return;
      current = withLocalProfile(next);
      notify();
    },
  };
}
