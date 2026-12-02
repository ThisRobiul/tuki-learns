import { describe, expect, it } from 'vitest';
import {
  attemptMatch,
  continueMemoryRound,
  gameRoundKey,
  gameSessionReducer,
  newMatchRound,
  newMemoryRound,
  revealMemoryCard,
  selectMatchPicture,
} from './rounds';
import { progressResult } from './engine';
import { playbackMatchesQuestion } from './audio-attempt';

const cards = [
  { key: 'apple-a', pair: 'apple' },
  { key: 'fish-a', pair: 'fish' },
  { key: 'apple-b', pair: 'apple' },
  { key: 'fish-b', pair: 'fish' },
];

describe('memory discovery without timed or luck-based grading', () => {
  it('keeps both mismatched cards exposed until the child explicitly continues', () => {
    let round = revealMemoryCard(newMemoryRound(), 'apple-a', cards);
    round = revealMemoryCard(round, 'fish-a', cards);
    expect(round.open).toEqual(['apple-a', 'fish-a']);
    expect(round.waiting).toBe(true);
    expect(revealMemoryCard(round, 'apple-b', cards)).toBe(round);
    const continued = continueMemoryRound(round);
    expect(continued.open).toEqual([]);
    expect(continued.waiting).toBe(false);
    expect(continued.turns).toBe(1);
  });
  it('rejects duplicate and unknown cards and completes each pair exactly once', () => {
    let round = revealMemoryCard(newMemoryRound(), 'apple-a', cards);
    expect(revealMemoryCard(round, 'apple-a', cards)).toBe(round);
    expect(revealMemoryCard(round, 'unknown', cards)).toBe(round);
    round = revealMemoryCard(round, 'apple-b', cards);
    expect(round.matched).toEqual(['apple']);
    expect(revealMemoryCard(round, 'apple-a', cards)).toBe(round);
    round = revealMemoryCard(revealMemoryCard(round, 'fish-a', cards), 'fish-b', cards);
    expect(round.matched).toHaveLength(2);
    expect(round.turns).toBe(2);
    expect(progressResult('memory', { correct: 0, total: 2 })).toEqual({ correct: 0, total: 0 });
  });
});

describe('atomic picture matching across pointer and keyboard events', () => {
  const ids = ['apple', 'fish', 'house'];
  it('does not score duplicated pointer/drop events twice', () => {
    const start = selectMatchPicture(newMatchRound(), 'apple', ids);
    const matched = attemptMatch(start, 'apple', 'apple', ids);
    expect(matched.correct).toBe(1);
    expect(attemptMatch(matched, 'apple', 'apple', ids)).toBe(matched);
    expect(matched.matched).toEqual(['apple']);
  });
  it('allows correction while keeping first-try credit honest', () => {
    let round = attemptMatch(newMatchRound(), 'apple', 'fish', ids);
    round = attemptMatch(round, 'apple', 'apple', ids);
    expect(round.correct).toBe(0);
    round = attemptMatch(round, 'fish', 'fish', ids);
    expect(round.correct).toBe(1);
    expect(round.matched).toHaveLength(2);
  });
  it('ignores foreign drag payloads and gives a useful message when no source is chosen', () => {
    const start = newMatchRound();
    expect(attemptMatch(start, 'foreign text', 'apple', ids)).toBe(start);
    expect(attemptMatch(start, 'apple', 'foreign text', ids)).toBe(start);
    const withoutSource = attemptMatch(start, null, 'apple', ids);
    expect(withoutSource.feedback).toBe('choose-picture');
    expect(withoutSource.correct).toBe(0);
    expect(withoutSource.missed).toEqual([]);
  });
});

describe('game navigation and language state', () => {
  it('actually returns to the lobby when a direct game URL changes to /games', () => {
    const active = { selected: 'memory' as const, practiceLanguage: 'bn' as const, run: 2 };
    const lobby = gameSessionReducer(active, { type: 'route', game: null });
    expect(lobby.selected).toBeNull();
    expect(lobby.run).toBeGreaterThan(active.run);
  });
  it('does not erase a round when the already selected language tab is pressed', () => {
    const active = { selected: 'words' as const, practiceLanguage: 'en' as const, run: 4 };
    expect(gameSessionReducer(active, { type: 'language', language: 'en' })).toBe(active);
  });
  it('opens a parent-selected language skill and starts a new round only for an actual change', () => {
    const active = { selected: 'letters' as const, practiceLanguage: 'bn' as const, run: 2 };
    const next = gameSessionReducer(active, {
      type: 'route',
      game: 'letters',
      practiceLanguage: 'en',
    });
    expect(next.practiceLanguage).toBe('en');
    expect(gameRoundKey(next, 2)).not.toBe(gameRoundKey(active, 2));
    expect(
      gameSessionReducer(next, { type: 'route', game: 'letters', practiceLanguage: 'en' }),
    ).toBe(next);
    // UI locale does not belong to session identity; translations reuse this same round key.
    expect(gameRoundKey({ ...next }, 2)).toBe(gameRoundKey(next, 2));
  });
});

describe('listening credit requires actual playback', () => {
  it('rejects failed, muted, stale and unrelated audio events', () => {
    expect(playbackMatchesQuestion({ kind: 'unavailable', text: 'Apple' }, 'Apple', true)).toBe(
      false,
    );
    expect(playbackMatchesQuestion({ kind: 'idle', text: '' }, 'Apple', true)).toBe(false);
    expect(playbackMatchesQuestion({ kind: 'speaking', text: 'Apple' }, 'Apple', false)).toBe(
      false,
    );
    expect(
      playbackMatchesQuestion({ kind: 'speaking', text: 'Lovely! You found it.' }, 'Apple', true),
    ).toBe(false);
  });
  it('accepts either local speech or bundled playback for the requested phrase', () => {
    expect(playbackMatchesQuestion({ kind: 'speaking', text: 'Apple' }, 'Apple', true)).toBe(true);
    expect(playbackMatchesQuestion({ kind: 'fallback', text: '  আপেল  ' }, 'আপেল', true)).toBe(
      true,
    );
  });
});
