import type { AppState } from '../../core/progress';
/** A file cannot silently grant permission to send lesson text to an online voice provider. */
export function prepareBackupRestore(backup: AppState, allowOnlineVoice: boolean): AppState {
  return {
    ...backup,
    settings: { ...backup.settings, remoteVoice: backup.settings.remoteVoice && allowOnlineVoice },
  };
}
