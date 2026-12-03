import { describe, it, expect } from 'vitest';
import {
  blankProfile,
  recordCompletion,
  totalStars,
  parseState,
  initialState,
  localDay,
  accuracyFor,
} from './progress';
describe('progress, privacy and persistence', () => {
  it('awards once and improves score without farming stars', () => {
    let p = blankProfile();
    const e = { id: 'math-1', subject: 'math' as const, title: 'Count', correct: 2, total: 3 };
    p = recordCompletion(p, e);
    expect(totalStars(p)).toBe(2);
    p = recordCompletion(p, e);
    expect(totalStars(p)).toBe(2);
    p = recordCompletion(p, { ...e, correct: 3 });
    expect(totalStars(p)).toBe(3);
    p = recordCompletion(p, { ...e, correct: 0 });
    expect(totalStars(p)).toBe(3);
    expect(p.completed['math-1'].attempts).toBe(4);
  });
  it('keeps free drawing out of accuracy claims', () => {
    const p = recordCompletion(blankProfile(), {
      id: 'draw',
      subject: 'drawing',
      title: 'Art',
      correct: 0,
      total: 0,
    });
    expect(totalStars(p)).toBe(1);
    expect(accuracyFor(p, 'drawing')).toBeNull();
  });
  it('rejects incompatible backups and clamps unsafe values', () => {
    expect(parseState({ schemaVersion: 2, profiles: [] })).toBeNull();
    const s = initialState();
    s.settings.dailyLimit = 999;
    expect(parseState(s)?.settings.dailyLimit).toBe(60);
    expect(parseState({ ...s, profiles: [{ ...s.profiles[0], id: '__proto__.x' }] })).toBeNull();
  });
  it('isolates profile history', () => {
    const first = recordCompletion(blankProfile('a'), {
      id: 'a1',
      subject: 'bangla',
      title: 'A',
      correct: 1,
      total: 1,
    });
    expect(totalStars(blankProfile('b'))).toBe(0);
    expect(totalStars(first)).toBe(3);
  });
  it('uses local calendar dates without UTC drift', () =>
    expect(localDay(new Date(2026, 11, 2, 0, 5))).toBe('2026-12-02'));
  it('migrates older voice settings to recordings and preserves an explicit device choice', () => {
    const original = initialState();
    const { voiceSource: _source, ...legacy } = original.settings;
    expect(parseState({ ...original, settings: legacy })?.settings.voiceSource).toBe('recorded');
    expect(
      parseState({ ...original, settings: { ...legacy, voiceSource: 'device' } })?.settings
        .voiceSource,
    ).toBe('device');
    expect(
      parseState({ ...original, settings: { ...legacy, voiceSource: 'unknown' } })?.settings
        .voiceSource,
    ).toBe('recorded');
  });
  it('keeps new vocabulary results through a saved-state and backup round trip', () => {
    const original = initialState();
    original.profiles[0] = recordCompletion(original.profiles[0], {
      id: 'vocabulary-body-match',
      subject: 'world',
      title: 'শরীরের অঙ্গ',
      correct: 5,
      total: 6,
    });
    const restored = parseState(JSON.parse(JSON.stringify(original)));
    expect(restored?.profiles[0].completed['vocabulary-body-match']).toMatchObject({
      correct: 5,
      total: 6,
      attempts: 1,
      subject: 'world',
    });
  });
});
