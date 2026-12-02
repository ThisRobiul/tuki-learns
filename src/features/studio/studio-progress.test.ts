import { describe, expect, it } from 'vitest';
import { initialState, parseState, recordCompletion } from '../../core/progress';
import { writingPracticeId } from './activityIds';

describe('studio completion persistence', () => {
  it.each([
    ['bangla', 'অ'],
    ['bangla', 'ড়'],
    ['bangla', 'য়'],
    ['bangla', 'ঁ'],
    ['bn-digits', '০'],
    ['bn-digits', '৯'],
    ['lowercase', 'a'],
    ['free', ''],
  ])('retains unscored %s / %s practice after export and reload', (group, letter) => {
    const id = writingPracticeId(group, letter);
    const state = initialState();
    state.profiles[0] = recordCompletion(
      state.profiles[0],
      { id, subject: 'writing', title: `${letter} practice`, correct: 0, total: 0 },
      '2026-12-02T12:00:00.000Z',
    );
    const reloaded = parseState(JSON.parse(JSON.stringify(state)));
    expect(reloaded?.profiles[0].completed[id]).toMatchObject({
      id,
      subject: 'writing',
      correct: 0,
      total: 0,
      attempts: 1,
    });
    expect(id).toMatch(/^[-a-zA-Z0-9_]{1,100}$/);
  });
  it('keeps canonical Bengali spellings stable without merging different characters', () => {
    expect(writingPracticeId('bangla', 'ড়')).toBe(writingPracticeId('bangla', 'ড\u09bc'));
    expect(writingPracticeId('bangla', 'ড')).not.toBe(writingPracticeId('bangla', 'ড়'));
    expect(writingPracticeId('bn-digits', '০')).not.toBe(writingPracticeId('bn-digits', '১'));
  });
  it('retains timestamp-based artwork IDs in progress', () => {
    const id = 'drawing-1796212800000';
    const state = initialState();
    state.profiles[0] = recordCompletion(state.profiles[0], {
      id,
      subject: 'drawing',
      title: 'My artwork',
      correct: 0,
      total: 0,
    });
    expect(parseState(JSON.parse(JSON.stringify(state)))?.profiles[0].completed[id].id).toBe(id);
  });
});
