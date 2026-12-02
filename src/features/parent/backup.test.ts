import { describe, expect, it } from 'vitest';
import { initialState } from '../../core/progress';
import { prepareBackupRestore } from './backup';

describe('explicit online voice consent during backup restore', () => {
  it('does not let an imported file enable network speech by itself', () => {
    const backup = initialState();
    backup.settings.remoteVoice = true;
    expect(prepareBackupRestore(backup, false).settings.remoteVoice).toBe(false);
    expect(backup.settings.remoteVoice).toBe(true);
  });
  it('restores online voices only with explicit consent and an enabled backup preference', () => {
    const backup = initialState();
    expect(prepareBackupRestore(backup, true).settings.remoteVoice).toBe(false);
    backup.settings.remoteVoice = true;
    expect(prepareBackupRestore(backup, true).settings.remoteVoice).toBe(true);
  });
});
