import type { AppState } from '../../core/progress';

/** Recheck the current state: another tab may already have removed a profile. */
export function removeProfile(state: AppState, profileId: string): AppState {
  const remaining = state.profiles.filter((profile) => profile.id !== profileId);
  if (remaining.length === 0 || remaining.length === state.profiles.length) return state;
  return {
    ...state,
    profiles: remaining,
    activeProfile: remaining.some((profile) => profile.id === state.activeProfile)
      ? state.activeProfile
      : remaining[0].id,
  };
}
