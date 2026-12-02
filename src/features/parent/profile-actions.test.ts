import { describe, expect, it } from 'vitest';
import { blankProfile, initialState } from '../../core/progress';
import { createProgressController } from '../../core/progressController';
import { removeProfile } from './profile-actions';

describe('profile deletion against the latest stored state', () => {
  it('keeps the last profile when another tab removes the other child during confirmation', async () => {
    let stored = initialState();
    stored.profiles.push(blankProfile('friend-2'));
    const repository = {
      load: () => structuredClone(stored),
      save: (next: typeof stored) => {
        stored = structuredClone(next);
        return true;
      },
    };
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const a = createProgressController(repository, async (task) => {
      await gate;
      task();
    });
    const b = createProgressController(repository);
    const deletion = a.dispatch((s) => removeProfile(s, 'friend-1'));
    await b.dispatch((s) => removeProfile(s, 'friend-2'));
    release();
    await deletion;
    expect(stored.profiles.map((p) => p.id)).toEqual(['friend-1']);
    expect(stored.activeProfile).toBe('friend-1');
    expect(a.snapshot()).toEqual(stored);
    expect(a.storageFailed()).toBe(false);
  });
  it('does not change the active child when the deletion target has already been removed', () => {
    const state = initialState();
    expect(removeProfile(state, 'already-removed')).toBe(state);
    expect(removeProfile(state, 'friend-1')).toBe(state);
  });
  it('preserves a different selected child when an earlier deletion confirmation completes', () => {
    const state = initialState();
    state.profiles.push(blankProfile('friend-2'), blankProfile('friend-3'));
    state.activeProfile = 'friend-3';
    const result = removeProfile(state, 'friend-1');
    expect(result.profiles.map((p) => p.id)).toEqual(['friend-2', 'friend-3']);
    expect(result.activeProfile).toBe('friend-3');
  });
});
