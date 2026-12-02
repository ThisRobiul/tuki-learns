import { describe, expect, it } from 'vitest';
import { createProgressController } from './progressController';
import {
  initialState,
  blankProfile,
  parseState,
  recordCompletion,
  type AppState,
} from './progress';

function sharedStorage() {
  let stored = initialState();
  let fail = false;
  let lockQueue = Promise.resolve();
  const repository = {
    load: () => structuredClone(stored),
    save: (next: AppState) => {
      if (fail) return false;
      stored = structuredClone(next);
      return true;
    },
  };
  const lock = (task: () => void) => {
    const next = lockQueue.then(task);
    lockQueue = next;
    return next;
  };
  return {
    repository,
    lock,
    fail: (value: boolean) => {
      fail = value;
    },
  };
}
const record = (id: string) => (s: AppState) => ({
  ...s,
  profiles: s.profiles.map((p) =>
    p.id === 'friend-1'
      ? recordCompletion(p, { id, subject: 'math', title: id, correct: 1, total: 2 })
      : p,
  ),
});

describe('progress write coordination', () => {
  it('keeps two tabs’ independently completed activities', async () => {
    const store = sharedStorage();
    const a = createProgressController(store.repository, store.lock);
    const b = createProgressController(store.repository, store.lock);
    await Promise.all([a.dispatch(record('one')), b.dispatch(record('two'))]);
    expect(Object.keys(store.repository.load().profiles[0].completed).sort()).toEqual([
      'one',
      'two',
    ]);
  });
  it('does not revive removed results when a stale tab changes a setting', async () => {
    const store = sharedStorage();
    store.repository.save(record('old')(store.repository.load()));
    const a = createProgressController(store.repository, store.lock);
    const b = createProgressController(store.repository, store.lock);
    await a.dispatch((s) => ({ ...s, profiles: s.profiles.map((p) => ({ ...p, completed: {} })) }));
    await b.dispatch((s) => ({ ...s, settings: { ...s.settings, sounds: false } }));
    expect(store.repository.load().profiles[0].completed).toEqual({});
    expect(store.repository.load().settings.sounds).toBe(false);
  });
  it('applies queued increments once even if an intermediate save fails', async () => {
    const store = sharedStorage();
    const controller = createProgressController(store.repository, store.lock);
    const add = (s: AppState) => ({
      ...s,
      profiles: s.profiles.map((p) => ({
        ...p,
        dailySeconds: { day: (p.dailySeconds.day ?? 0) + 5 },
      })),
    });
    store.fail(true);
    await Promise.all([controller.dispatch(add), controller.dispatch(add)]);
    expect(controller.snapshot().profiles[0].dailySeconds.day).toBe(10);
    expect(controller.storageFailed()).toBe(true);
    store.fail(false);
    await controller.dispatch(add);
    expect(store.repository.load().profiles[0].dailySeconds.day).toBe(15);
    expect(controller.storageFailed()).toBe(false);
  });
  it('replays failed writes over another tab’s newer progress without reviving removed results', async () => {
    const store = sharedStorage();
    store.repository.save(record('old')(store.repository.load()));
    let failA = true;
    const a = createProgressController(
      { ...store.repository, save: (next) => !failA && store.repository.save(next) },
      store.lock,
    );
    const b = createProgressController(store.repository, store.lock);
    await a.dispatch(record('one'));
    await b.dispatch((s) =>
      record('two')({
        ...s,
        profiles: s.profiles.map((p) => ({ ...p, completed: {} })),
      }),
    );
    a.acceptExternal(store.repository.load());
    failA = false;
    await a.dispatch((s) => ({ ...s, settings: { ...s.settings, sounds: false } }));
    const stored = store.repository.load();
    expect(Object.keys(stored.profiles[0].completed).sort()).toEqual(['one', 'two']);
    expect(stored.profiles[0].completed.one.attempts).toBe(1);
    expect(stored.profiles[0].completed.two.attempts).toBe(1);
    expect(stored.settings.sounds).toBe(false);
    expect(a.storageFailed()).toBe(false);
  });
  it('discards unsaved edits superseded by a confirmed backup replacement', async () => {
    const store = sharedStorage();
    const controller = createProgressController(store.repository, store.lock);
    store.fail(true);
    await controller.dispatch(record('unsaved'));
    const backup = initialState();
    backup.settings.language = 'en';
    await controller.dispatch(backup);
    store.fail(false);
    await controller.dispatch((s) => ({ ...s, settings: { ...s.settings, sounds: false } }));
    expect(store.repository.load().profiles[0].completed).toEqual({});
    expect(store.repository.load().settings).toMatchObject({ language: 'en', sounds: false });
  });
  it('settles a throwing commit updater and continues receiving external state and later writes', async () => {
    const store = sharedStorage();
    const initial = store.repository.load();
    initial.profiles.push(blankProfile('friend-2'));
    store.repository.save(initial);
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const controller = createProgressController(store.repository, async (task) => {
      await gate;
      task();
    });
    // This succeeds optimistically, then throws after another tab removes friend-2.
    const deletion = controller.dispatch((s) => {
      const remaining = s.profiles.filter((p) => p.id !== 'friend-1');
      return { ...s, profiles: remaining, activeProfile: remaining[0].id };
    });
    store.repository.save({ ...initial, profiles: [initial.profiles[0]] });
    release();
    await deletion;
    expect(controller.snapshot().profiles.map((p) => p.id)).toEqual(['friend-1']);
    expect(controller.storageFailed()).toBe(true);
    controller.acceptExternal(record('external')(store.repository.load()));
    expect(controller.snapshot().profiles[0].completed.external).toBeDefined();
    await controller.dispatch(record('later'));
    expect(store.repository.load().profiles[0].completed.later.attempts).toBe(1);
    expect(controller.storageFailed()).toBe(false);
  });
  it('does not poison the queue when an updater throws during its optimistic call', async () => {
    const store = sharedStorage();
    const controller = createProgressController(store.repository, store.lock);
    await controller.dispatch(() => {
      throw new Error('Invalid edit');
    });
    expect(controller.snapshot()).toEqual(store.repository.load());
    expect(controller.storageFailed()).toBe(true);
    await controller.dispatch(record('later'));
    expect(store.repository.load().profiles[0].completed.later.attempts).toBe(1);
    expect(controller.storageFailed()).toBe(false);
  });
  it('preserves a tab’s selected child when accepting another tab’s progress', () => {
    const store = sharedStorage();
    const initial = store.repository.load();
    initial.profiles.push(blankProfile('friend-2'));
    store.repository.save(initial);
    const controller = createProgressController(store.repository);
    controller.acceptExternal({ ...record('new')(initial), activeProfile: 'friend-2' });
    expect(controller.snapshot().activeProfile).toBe('friend-1');
    expect(controller.snapshot().profiles[0].completed.new).toBeDefined();
  });
  it('does not exceed six profiles when two tabs add at the same time', async () => {
    const store = sharedStorage();
    const initial = store.repository.load();
    initial.profiles = Array.from({ length: 5 }, (_, i) => blankProfile(`friend-${i + 1}`));
    store.repository.save(initial);
    const add = (id: string) => (s: AppState) =>
      s.profiles.length >= 6 ? s : { ...s, profiles: [...s.profiles, blankProfile(id)] };
    const a = createProgressController(store.repository, store.lock);
    const b = createProgressController(store.repository, store.lock);
    await Promise.all([a.dispatch(add('six')), b.dispatch(add('seven'))]);
    expect(store.repository.load().profiles).toHaveLength(6);
  });
  it('allows an explicitly confirmed backup replacement rather than merging removed data back', async () => {
    const store = sharedStorage();
    store.repository.save(record('old')(store.repository.load()));
    const controller = createProgressController(store.repository, store.lock);
    const backup = initialState();
    backup.settings.language = 'en';
    await controller.dispatch(backup);
    expect(store.repository.load()).toEqual(backup);
  });
  it('falls back to a current-state write if the browser refuses the lock API', async () => {
    const store = sharedStorage();
    const controller = createProgressController(store.repository, async () => {
      throw new Error('Unavailable');
    });
    await controller.dispatch(record('saved'));
    expect(store.repository.load().profiles[0].completed.saved.attempts).toBe(1);
  });
});

it('migrates luck-dependent legacy memory scores to participation on load and replay', () => {
  const state = initialState();
  state.profiles[0].completed['game-memory-level-1'] = {
    id: 'game-memory-level-1',
    subject: 'games',
    title: 'Memory',
    correct: 1,
    total: 6,
    attempts: 3,
    completedAt: '',
    practicedAt: '',
  };
  const restored = parseState(state)!;
  expect(restored.profiles[0].completed['game-memory-level-1']).toMatchObject({
    correct: 0,
    total: 0,
    attempts: 3,
  });
  const next = recordCompletion(state.profiles[0], {
    id: 'game-memory-level-1',
    subject: 'games',
    title: 'Memory',
    correct: 0,
    total: 0,
  });
  expect(next.completed['game-memory-level-1']).toMatchObject({
    correct: 0,
    total: 0,
    attempts: 4,
  });
});
