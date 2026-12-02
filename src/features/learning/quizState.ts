import type { Question } from '../../types';

export interface QuizState {
  at: number;
  picked: number | null;
  missed: number[];
  correctCount: number;
  completed: boolean;
}

export type QuizAction =
  { type: 'answer'; questionId: string; choice: number } | { type: 'next'; questionId: string };

export function createQuizState(): QuizState {
  return { at: 0, picked: null, missed: [], correctCount: 0, completed: false };
}

/** One transition owns both the answer and its first-attempt score. */
export function transitionQuiz(
  state: QuizState,
  action: QuizAction,
  questions: readonly Question[],
): QuizState {
  const question = questions[state.at];
  // A delayed/double click must not act on the next question or complete twice.
  if (state.completed || !question || action.questionId !== question.id) return state;
  const solved = state.picked === question.answer;

  if (action.type === 'answer') {
    if (
      solved ||
      !Number.isInteger(action.choice) ||
      action.choice < 0 ||
      action.choice >= question.choices.length ||
      state.missed.includes(action.choice)
    )
      return state;

    const correct = action.choice === question.answer;
    return {
      ...state,
      picked: action.choice,
      missed: correct ? state.missed : [...state.missed, action.choice],
      correctCount: state.correctCount + (correct && state.missed.length === 0 ? 1 : 0),
    };
  }

  if (!solved) return state;
  if (state.at + 1 === questions.length) return { ...state, completed: true };
  return { ...state, at: state.at + 1, picked: null, missed: [] };
}
