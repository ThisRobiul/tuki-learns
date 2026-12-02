import { describe, expect, it } from 'vitest';
import { lessons, stories } from '../../content/curriculum';
import { createQuizState, transitionQuiz } from './quizState';

const questions = lessons.find((lesson) => lesson.id === 'bn-vowels')!.quiz;
const first = questions[0];

describe('quiz attempt accounting', () => {
  it('keeps a wrong first attempt when the child retries, without duplicate points', () => {
    const initial = createQuizState();
    const wrong = (first.answer + 1) % first.choices.length;
    const retry = transitionQuiz(
      initial,
      { type: 'answer', questionId: first.id, choice: wrong },
      questions,
    );
    expect(retry.correctCount).toBe(0);
    expect(retry.missed).toEqual([wrong]);
    expect(initial.missed).toEqual([]);
    expect(
      transitionQuiz(retry, { type: 'answer', questionId: first.id, choice: wrong }, questions),
    ).toBe(retry);

    const solved = transitionQuiz(
      retry,
      { type: 'answer', questionId: first.id, choice: first.answer },
      questions,
    );
    expect(solved.correctCount).toBe(0);
    expect(solved.picked).toBe(first.answer);
    expect(
      transitionQuiz(
        solved,
        { type: 'answer', questionId: first.id, choice: first.answer },
        questions,
      ),
    ).toBe(solved);
  });

  it('counts a first-try answer once and rejects delayed answer/next events from the preceding question', () => {
    const answered = transitionQuiz(
      createQuizState(),
      { type: 'answer', questionId: first.id, choice: first.answer },
      questions,
    );
    expect(answered.correctCount).toBe(1);
    expect(
      transitionQuiz(
        answered,
        { type: 'answer', questionId: first.id, choice: first.answer },
        questions,
      ),
    ).toBe(answered);
    const next = transitionQuiz(answered, { type: 'next', questionId: first.id }, questions);
    expect(next.at).toBe(1);
    expect(next.picked).toBeNull();
    expect(next.missed).toEqual([]);
    expect(transitionQuiz(next, { type: 'next', questionId: first.id }, questions)).toBe(next);
    expect(
      transitionQuiz(
        next,
        { type: 'answer', questionId: first.id, choice: first.answer },
        questions,
      ),
    ).toBe(next);
  });

  it('cannot skip an unanswered or wrong question, or accept an invalid choice', () => {
    const initial = createQuizState();
    expect(transitionQuiz(initial, { type: 'next', questionId: first.id }, questions)).toBe(
      initial,
    );
    for (const choice of [-1, first.choices.length, 0.5, Number.NaN])
      expect(
        transitionQuiz(initial, { type: 'answer', questionId: first.id, choice }, questions),
      ).toBe(initial);
    const retry = transitionQuiz(
      initial,
      { type: 'answer', questionId: first.id, choice: (first.answer + 1) % first.choices.length },
      questions,
    );
    expect(transitionQuiz(retry, { type: 'next', questionId: first.id }, questions)).toBe(retry);
    expect(transitionQuiz(initial, { type: 'next', questionId: first.id }, [])).toBe(initial);
  });

  it('finishes every published lesson/story quiz once with a bounded first-attempt score', () => {
    const quizzes = [
      ...lessons.map((lesson) => lesson.quiz),
      ...stories.map((story) => story.questions),
    ];
    for (const quiz of quizzes) {
      let state = createQuizState();
      for (const [index, question] of quiz.entries()) {
        expect(state.at).toBe(index);
        // One wrong answer per quiz makes the expected score independent of the answer-key positions.
        if (index === 0)
          state = transitionQuiz(
            state,
            {
              type: 'answer',
              questionId: question.id,
              choice: (question.answer + 1) % question.choices.length,
            },
            quiz,
          );
        state = transitionQuiz(
          state,
          { type: 'answer', questionId: question.id, choice: question.answer },
          quiz,
        );
        state = transitionQuiz(state, { type: 'next', questionId: question.id }, quiz);
      }
      expect(state.completed).toBe(true);
      expect(state.correctCount).toBe(quiz.length - 1);
      expect(state.at).toBe(quiz.length - 1);
      const last = quiz.at(-1)!;
      expect(transitionQuiz(state, { type: 'next', questionId: last.id }, quiz)).toBe(state);
      expect(
        transitionQuiz(state, { type: 'answer', questionId: last.id, choice: last.answer }, quiz),
      ).toBe(state);
    }
  });

  it('starts an explicit replay with a fresh attempt rather than carrying the old wrong answers', () => {
    const initial = createQuizState();
    const retry = transitionQuiz(
      initial,
      { type: 'answer', questionId: first.id, choice: (first.answer + 1) % first.choices.length },
      questions,
    );
    expect(retry.missed).toHaveLength(1);
    const replay = createQuizState();
    expect(replay.missed).toEqual([]);
    expect(
      transitionQuiz(
        replay,
        { type: 'answer', questionId: first.id, choice: first.answer },
        questions,
      ).correctCount,
    ).toBe(1);
  });
});
