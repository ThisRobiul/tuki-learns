import type { VocabularyItem } from '../../content/vocabulary';

export type PracticeDirection = 'en-bn' | 'bn-en';
export interface VocabularyQuestion {
  id: string;
  itemId: string;
  choices: string[];
}
export interface VocabularyPractice {
  at: number;
  picked: string | null;
  tried: string[];
  correct: number;
  completed: boolean;
}
export type PracticeAction =
  { type: 'answer'; questionId: string; itemId: string } | { type: 'next'; questionId: string };

export function newVocabularyPractice(): VocabularyPractice {
  return { at: 0, picked: null, tried: [], correct: 0, completed: false };
}

/** A deterministic deck makes replayable tests and avoids changing a question on translation. */
function shuffle<T>(values: readonly T[], seed: number): T[] {
  const next = [...values];
  let value = seed >>> 0;
  for (let i = next.length - 1; i > 0; i--) {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    const j = value % (i + 1);
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export function vocabularyQuestions(
  items: readonly VocabularyItem[],
  run: number,
  count = 6,
): VocabularyQuestion[] {
  const unique = [...new Map(items.map((item) => [item.id, item])).values()];
  if (unique.length < 2) return [];
  const seed = unique.reduce((value, item) => value + item.id.length * 17, 173) + run * 43;
  // Rotate the ordered deck before choosing a batch: consecutive runs reach every item.
  const start = (run * count) % unique.length;
  const batch = [...unique.slice(start), ...unique.slice(0, start)].slice(0, count);
  return batch.map((item, index) => ({
    id: `${item.id}:${run}:${index}`,
    itemId: item.id,
    choices: shuffle(
      [
        item.id,
        ...shuffle(
          unique.filter((other) => other.id !== item.id),
          seed + index,
        )
          .slice(0, 3)
          .map((other) => other.id),
      ],
      seed + index * 31,
    ),
  }));
}

/** Duplicate answers, stale Next events and events after completion cannot add credit. */
export function transitionVocabularyPractice(
  state: VocabularyPractice,
  action: PracticeAction,
  questions: readonly VocabularyQuestion[],
): VocabularyPractice {
  if (state.completed) return state;
  const question = questions[state.at];
  if (!question || question.id !== action.questionId) return state;
  if (action.type === 'answer') {
    if (
      state.picked === question.itemId ||
      !question.choices.includes(action.itemId) ||
      state.tried.includes(action.itemId)
    )
      return state;
    return {
      ...state,
      picked: action.itemId,
      tried: [...state.tried, action.itemId],
      correct:
        state.correct + (action.itemId === question.itemId && state.tried.length === 0 ? 1 : 0),
    };
  }
  if (state.picked !== question.itemId) return state;
  if (state.at === questions.length - 1) return { ...state, completed: true };
  return { ...state, at: state.at + 1, picked: null, tried: [] };
}

export function vocabularySearch(items: readonly VocabularyItem[], query: string) {
  const normalized = query.normalize('NFC').trim().toLocaleLowerCase();
  if (!normalized) return [...items];
  return items.filter((item) =>
    `${item.name.bn} ${item.name.en} ${item.fact.bn} ${item.fact.en}`
      .normalize('NFC')
      .toLocaleLowerCase()
      .includes(normalized),
  );
}
