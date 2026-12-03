import { describe, expect, it } from 'vitest';
import type { VocabularyItem } from '../../content/vocabulary';
import {
  newVocabularyPractice,
  transitionVocabularyPractice,
  vocabularyQuestions,
  vocabularySearch,
} from './practice';

const entries: VocabularyItem[] = Array.from({ length: 10 }, (_, i) => ({
  id: `item-${i}`,
  categoryId: 'animals',
  name: { bn: i === 0 ? 'বিড়াল' : `প্রাণী ${i}`, en: i === 0 ? 'Cat' : `Animal ${i}` },
  fact: { bn: 'একটি প্রাণী।', en: 'An animal.' },
  emoji: '🐈',
  level: 1,
}));

describe('vocabulary practice', () => {
  it('creates bounded valid questions with unique choices containing the answer', () => {
    const deck = vocabularyQuestions(entries, 0);
    expect(deck).toHaveLength(6);
    for (const question of deck) {
      expect(new Set(question.choices).size).toBe(question.choices.length);
      expect(question.choices).toContain(question.itemId);
      expect(question.choices.every((id) => entries.some((item) => item.id === id))).toBe(true);
    }
  });
  it('reaches every item over consecutive practice batches', () => {
    const seen = new Set(
      [0, 1].flatMap((run) => vocabularyQuestions(entries, run).map((q) => q.itemId)),
    );
    expect(seen.size).toBe(entries.length);
  });
  it('holds a stable deck without using interface language', () => {
    expect(vocabularyQuestions(entries, 2)).toEqual(vocabularyQuestions(entries, 2));
  });
  it('requires at least two distinct learning items', () => {
    expect(vocabularyQuestions([], 0)).toEqual([]);
    expect(vocabularyQuestions([entries[0], entries[0]], 0)).toEqual([]);
  });
  it('does not grant first-attempt credit after a wrong answer', () => {
    const deck = vocabularyQuestions(entries, 0);
    const q = deck[0];
    let state = newVocabularyPractice();
    state = transitionVocabularyPractice(
      state,
      { type: 'answer', questionId: q.id, itemId: q.choices.find((id) => id !== q.itemId)! },
      deck,
    );
    state = transitionVocabularyPractice(
      state,
      { type: 'answer', questionId: q.id, itemId: q.itemId },
      deck,
    );
    expect(state.correct).toBe(0);
    expect(state.picked).toBe(q.itemId);
  });
  it('rejects duplicate, unknown and stale inputs', () => {
    const deck = vocabularyQuestions(entries, 0);
    const q = deck[0];
    const initial = newVocabularyPractice();
    expect(transitionVocabularyPractice(initial, { type: 'next', questionId: q.id }, deck)).toBe(
      initial,
    );
    expect(
      transitionVocabularyPractice(
        initial,
        { type: 'answer', questionId: q.id, itemId: 'injected' },
        deck,
      ),
    ).toBe(initial);
    let state = transitionVocabularyPractice(
      initial,
      { type: 'answer', questionId: q.id, itemId: q.itemId },
      deck,
    );
    expect(state.correct).toBe(1);
    expect(
      transitionVocabularyPractice(
        state,
        { type: 'answer', questionId: q.id, itemId: q.itemId },
        deck,
      ),
    ).toBe(state);
    state = transitionVocabularyPractice(state, { type: 'next', questionId: q.id }, deck);
    expect(state.at).toBe(1);
    expect(transitionVocabularyPractice(state, { type: 'next', questionId: q.id }, deck)).toBe(
      state,
    );
  });
  it('settles once after all questions and preserves its final score', () => {
    const deck = vocabularyQuestions(entries, 0);
    let state = newVocabularyPractice();
    for (const q of deck) {
      state = transitionVocabularyPractice(
        state,
        { type: 'answer', questionId: q.id, itemId: q.itemId },
        deck,
      );
      state = transitionVocabularyPractice(state, { type: 'next', questionId: q.id }, deck);
    }
    expect(state.completed).toBe(true);
    expect(state.correct).toBe(6);
    expect(
      transitionVocabularyPractice(state, { type: 'next', questionId: deck[5].id }, deck),
    ).toBe(state);
  });
  it('searches both languages case-insensitively and handles empty input', () => {
    expect(vocabularySearch(entries, ' CAT ')).toEqual([entries[0]]);
    expect(vocabularySearch(entries, 'বিড়াল')).toEqual([entries[0]]);
    expect(vocabularySearch(entries, '   ')).toHaveLength(10);
    expect(vocabularySearch(entries, 'missing')).toEqual([]);
  });
});
