import { useCallback, useEffect, useState } from 'react';
import {
  localRepository,
  recordCompletion,
  blankProfile,
  localDay,
  parseState,
  initialState,
  STORAGE_KEY,
  type Profile,
  type Settings,
} from './progress';
import { createProgressController, type StateUpdate } from './progressController';
import type { CompletionEvent, Level } from '../types';

export function useAppState() {
  const [controller] = useState(() =>
    createProgressController(
      localRepository,
      typeof navigator !== 'undefined' && navigator.locks
        ? (task) => navigator.locks.request('tuki-progress-write-v1', task)
        : undefined,
    ),
  );
  const [state, renderState] = useState(controller.snapshot);
  const [storageError, setStorageError] = useState(false);
  useEffect(
    () =>
      controller.subscribe(() => {
        renderState(controller.snapshot());
        setStorageError(controller.storageFailed());
      }),
    [controller],
  );
  useEffect(() => {
    const receive = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      try {
        const next = event.newValue ? parseState(JSON.parse(event.newValue)) : initialState();
        if (next) controller.acceptExternal(next);
      } catch {
        /* A malformed other-tab write must not erase a usable local session. */
      }
    };
    window.addEventListener('storage', receive);
    return () => window.removeEventListener('storage', receive);
  }, [controller]);
  const setState = useCallback(
    (update: StateUpdate) => {
      void controller.dispatch(update);
    },
    [controller],
  );
  const profile = state.profiles.find((p) => p.id === state.activeProfile) ?? state.profiles[0];
  const updateProfile = useCallback(
    (fn: (p: Profile) => Profile) => {
      const targetId = profile.id;
      setState((s) => ({ ...s, profiles: s.profiles.map((p) => (p.id === targetId ? fn(p) : p)) }));
    },
    [profile.id, setState],
  );
  const complete = useCallback(
    (event: CompletionEvent) => updateProfile((p) => recordCompletion(p, event)),
    [updateProfile],
  );
  const settings = useCallback(
    (changes: Partial<Settings>) =>
      setState((s) => ({ ...s, settings: { ...s.settings, ...changes } })),
    [setState],
  );
  const setLevel = useCallback(
    (level: Level) => updateProfile((p) => ({ ...p, level })),
    [updateProfile],
  );
  const addSeconds = useCallback(
    (seconds: number) => {
      const day = localDay();
      const delta = Number.isFinite(seconds) ? Math.max(0, Math.min(10, seconds)) : 0;
      updateProfile((p) => ({
        ...p,
        dailySeconds: {
          ...p.dailySeconds,
          [day]: Math.min(86400, (p.dailySeconds[day] ?? 0) + delta),
        },
      }));
    },
    [updateProfile],
  );
  const addProfile = (nickname: string, level: Level, avatar: string) => {
    const id = `friend-${crypto.randomUUID()}`;
    setState((s) =>
      s.profiles.length >= 6
        ? s
        : {
            ...s,
            activeProfile: id,
            profiles: [
              ...s.profiles,
              blankProfile(id, nickname.trim().slice(0, 24) || 'ছোট্ট বন্ধু', level, avatar),
            ],
          },
    );
  };
  return {
    state,
    setState,
    profile,
    storageError,
    updateProfile,
    complete,
    settings,
    setLevel,
    addSeconds,
    addProfile,
  };
}
