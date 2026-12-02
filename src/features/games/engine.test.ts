import { describe, expect, it } from 'vitest';
import type { Language, Level } from '../../types';
import {
  answerAttempt,
  buildQuestions,
  freshAttempt,
  revealHint,
  completionId,
  games,
  getGameAudioPhrases,
  makeMathProblem,
  makePairs,
  numberLabel,
  pairCount,
  seededRandom,
  shuffle,
  wordClues,
} from './engine';

const levels: Level[] = [1, 2, 3];
const languages: Language[] = ['bn', 'en'];

describe('age-appropriate game generation', () => {
  it('produces replayable rounds with exactly one available answer and no repeated choice IDs', () => {
    for (const level of levels)
      for (const language of languages)
        for (const game of games)
          for (let seed = 0; seed < 50; seed++) {
            if (game.id === 'memory' || game.id === 'matching') continue;
            const round = buildQuestions(game.id, level, language, seed);
            expect(round).toHaveLength(6);
            expect(new Set(round.map((q) => q.id)).size).toBe(round.length);
            for (const question of round) {
              expect(question.choices.filter((c) => c.id === question.answer)).toHaveLength(1);
              expect(new Set(question.choices.map((c) => c.id)).size).toBe(question.choices.length);
              expect(question.prompt.bn.length).toBeGreaterThan(3);
              expect(question.prompt.en.length).toBeGreaterThan(3);
              expect(question.choices.length).toBeGreaterThanOrEqual(3);
            }
          }
  });
  it('never creates negative subtraction, division remainders, division by zero or incorrect arithmetic', () => {
    const observed = new Set<string>();
    for (const level of levels)
      for (let seed = 0; seed < 200; seed++) {
        const random = seededRandom(seed);
        for (let index = 0; index < 12; index++) {
          const p = makeMathProblem(level, index, random);
          const expected =
            p.operator === '+'
              ? p.a + p.b
              : p.operator === '−'
                ? p.a - p.b
                : p.operator === '×'
                  ? p.a * p.b
                  : p.a / p.b;
          expect(p.answer).toBe(expected);
          expect(p.answer).toBeGreaterThanOrEqual(0);
          expect(Number.isInteger(p.answer)).toBe(true);
          if (p.operator === '÷') expect(p.b).toBeGreaterThan(0);
          if (level === 1) expect(p.answer).toBeLessThanOrEqual(5);
          if (level === 2) expect(p.answer).toBeLessThanOrEqual(20);
          if (level === 3) observed.add(p.operator);
        }
      }
    expect([...observed].sort()).toEqual(['+', '×', '÷', '−'].sort());
  });
  it('fills every authored spelling gap to form the exact intended word including Bengali vowel marks', () => {
    for (const language of languages)
      for (const clue of wordClues[language]) {
        expect(clue.display.replace(/\s/g, '').replace('_', clue.letter)).toBe(clue.word);
        expect(clue.choices.filter((letter) => letter === clue.letter)).toHaveLength(1);
        expect(new Set(clue.choices).size).toBe(clue.choices.length);
        expect(clue.display.match(/_/g)).toHaveLength(1);
      }
  });
  it('keeps listening answers out of the visible clue and stores the correct language explicitly', () => {
    for (const language of languages) {
      for (const q of buildQuestions('listening', 1, language, 37)) {
        expect(q.display).toBeUndefined();
        expect(q.audioLanguage).toBe(language);
        expect(q.audio).toBe(q.hint);
        expect(q.choices.find((c) => c.id === q.answer)?.label).toBe(q.audio);
      }
    }
  });
  it('maintains level-appropriate matching sizes without duplicate pairs', () => {
    for (const level of levels)
      for (let seed = 0; seed < 50; seed++) {
        const pairs = makePairs(level, seededRandom(seed));
        expect(pairs.length).toBe(pairCount(level));
        expect(new Set(pairs.map((p) => p.id)).size).toBe(pairs.length);
      }
    expect(levels.map(pairCount)).toEqual([3, 4, 6]);
  });
  it('requires corresponding lowercase English letters for older children', () => {
    for (const q of buildQuestions('letters', 3, 'en', 17))
      expect(q.answer).toBe(q.display!.toLowerCase());
    for (const q of buildQuestions('letters', 1, 'en', 17)) expect(q.answer).toBe(q.display);
  });
  it('has one deterministic answer for every repeating or numeric sequence', () => {
    for (const level of levels)
      for (let seed = 0; seed < 80; seed++) {
        for (const q of buildQuestions('patterns', level, 'en', seed)) {
          if (q.explanation) {
            const numbers = q.display!.split(' · ').slice(0, -1).map(Number);
            const step = numbers[1] - numbers[0];
            expect(Number(q.answer)).toBe(numbers[3] + step);
            expect(numbers[2] - numbers[1]).toBe(step);
          } else {
            const values = q.display!.split(/\s+/).filter((s) => s !== '?');
            if (level === 1) expect(q.answer).toBe(values[1]);
            else expect(q.answer).toBe(values[2]);
          }
        }
      }
  });
});

describe('stable progress and audio contracts', () => {
  it('does not create fresh reward IDs for replays or cosmetic locale changes', () => {
    expect(completionId('math', 1, 'bn')).toBe(completionId('math', 1, 'en'));
    expect(completionId('memory', 2, 'bn')).toBe(completionId('memory', 2, 'en'));
    expect(completionId('letters', 1, 'bn')).not.toBe(completionId('letters', 1, 'en'));
    expect(completionId('letters', 1, 'bn')).not.toBe(completionId('letters', 2, 'bn'));
  });
  it('includes every spoken prompt and answer in the build-time audio catalogue', () => {
    const audio = getGameAudioPhrases();
    const keys = new Set(audio.map((a) => `${a.language}:${a.text}`));
    expect(keys.size).toBe(audio.length);
    for (const contentLanguage of languages)
      for (const level of levels)
        for (const game of games)
          for (let seed = 60; seed < 75; seed++) {
            for (const question of buildQuestions(game.id, level, contentLanguage, seed)) {
              for (const language of languages)
                expect(keys.has(`${language}:${question.prompt[language]}`)).toBe(true);
              if (question.audio)
                expect(keys.has(`${question.audioLanguage}:${question.audio}`)).toBe(true);
            }
          }
  });
  it('shuffles without mutating input or losing values, with reproducible test seeds', () => {
    const original = [1, 2, 3, 4, 5, 6];
    const output = shuffle(original, seededRandom(16));
    expect(original).toEqual([1, 2, 3, 4, 5, 6]);
    expect([...output].sort()).toEqual(original);
    expect(output).toEqual(shuffle(original, seededRandom(16)));
  });
  it('formats numbers using the selected teaching script', () => {
    expect(numberLabel(120, 'bn')).toBe('১২০');
    expect(numberLabel(120, 'en')).toBe('120');
  });
});

describe('first-attempt scoring and hints', () => {
  it('never awards a listening point before audio is requested', () => {
    expect(answerAttempt(freshAttempt(), true, true).awarded).toBe(false);
    expect(answerAttempt({ ...freshAttempt(), listened: true }, true, true).awarded).toBe(true);
  });
  it('never turns a revealed-word answer into unassisted credit even if listening follows', () => {
    const assisted = revealHint(freshAttempt());
    expect(answerAttempt(assisted, true, true).awarded).toBe(false);
    expect(answerAttempt({ ...assisted, listened: true }, true, true).awarded).toBe(false);
  });
  it('permits completing after an error but does not award a first-attempt point', () => {
    const wrong = answerAttempt(freshAttempt(), false);
    const solved = answerAttempt(wrong, true);
    expect(solved.solved).toBe(true);
    expect(solved.awarded).toBe(false);
  });
  it('ignores repeated answers once solved and does not erase correctly earned credit if a hint is opened afterwards', () => {
    const solved = answerAttempt(freshAttempt(), true);
    expect(solved.awarded).toBe(true);
    expect(answerAttempt(solved, true)).toBe(solved);
    expect(answerAttempt(solved, false)).toBe(solved);
    expect(revealHint(solved)).toBe(solved);
  });
  it('uses progress keys accepted by the persistence validator', () => {
    for (const level of levels)
      for (const language of languages)
        for (const game of games) {
          expect(completionId(game.id, level, language)).toMatch(/^[-a-zA-Z0-9_]{1,100}$/);
        }
  });
});

describe('unambiguous spelling instructions', () => {
  it('provides a target meaning before choosing a potentially ambiguous Bengali completion', () => {
    const questions = buildQuestions('words', 1, 'bn', 4);
    const mango = questions.find((question) => question.display === 'আ _')!;
    expect(mango.choices.some((choice) => choice.id === 'র')).toBe(true); // আর is also a real word.
    expect(mango.prompt.bn).toContain('ফল');
    expect(mango.prompt.en).toContain('mango');
    expect(mango.answer).toBe('ম');
  });
  it('keeps vowel marks attached to known Bengali letters around the gap', () => {
    for (const clue of wordClues.bn) expect(clue.display).not.toMatch(/_\s*[া-ৌ]/u);
  });
});
