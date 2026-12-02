import type { Language, Level } from '../../types';
import type { GameId } from './engine';

export interface GameSession {
  selected: GameId | null;
  practiceLanguage: Language;
  run: number;
}
export type SessionAction =
  | { type: 'route'; game: GameId | null; practiceLanguage?: Language }
  | { type: 'begin'; game: GameId }
  | { type: 'replay' }
  | { type: 'language'; language: Language }
  | { type: 'lobby' };

/** Interface language is deliberately not round identity: translating UI must not erase work. */
export function gameSessionReducer(state: GameSession, action: SessionAction): GameSession {
  switch (action.type) {
    case 'route': {
      const practiceLanguage = action.practiceLanguage ?? state.practiceLanguage;
      if (state.selected === action.game && state.practiceLanguage === practiceLanguage)
        return state;
      return { selected: action.game, practiceLanguage, run: state.run + 1 };
    }
    case 'begin':
      return { ...state, selected: action.game, run: state.run + 1 };
    case 'replay':
      return { ...state, run: state.run + 1 };
    case 'language':
      return state.practiceLanguage === action.language
        ? state
        : { ...state, practiceLanguage: action.language, run: state.run + 1 };
    case 'lobby':
      return { ...state, selected: null };
  }
}
export function gameRoundKey(session: GameSession, level: Level): string {
  return `${session.selected ?? 'lobby'}-${level}-${session.practiceLanguage}-${session.run}`;
}

export interface MemoryToken {
  key: string;
  pair: string;
}
export interface MemoryRound {
  open: string[];
  matched: string[];
  turns: number;
  waiting: boolean;
  feedback: 'start' | 'pair' | 'different';
}
export function newMemoryRound(): MemoryRound {
  return { open: [], matched: [], turns: 0, waiting: false, feedback: 'start' };
}
export function revealMemoryCard(
  state: MemoryRound,
  key: string,
  cards: readonly MemoryToken[],
): MemoryRound {
  const card = cards.find((candidate) => candidate.key === key);
  if (!card || state.waiting || state.open.includes(key) || state.matched.includes(card.pair))
    return state;
  if (state.open.length === 0) return { ...state, open: [key] };
  const first = cards.find((candidate) => candidate.key === state.open[0]);
  if (!first) return { ...state, open: [key] };
  return first.pair === card.pair
    ? {
        ...state,
        open: [],
        matched: [...state.matched, card.pair],
        turns: state.turns + 1,
        feedback: 'pair',
      }
    : {
        ...state,
        open: [first.key, card.key],
        turns: state.turns + 1,
        waiting: true,
        feedback: 'different',
      };
}
/** A child explicitly continues; no countdown hides information from a slow reader. */
export function continueMemoryRound(state: MemoryRound): MemoryRound {
  return state.waiting ? { ...state, open: [], waiting: false, feedback: 'start' } : state;
}

export interface MatchRound {
  selected: string | null;
  matched: string[];
  missed: string[];
  correct: number;
  wrongTarget: string | null;
  feedback: 'start' | 'choose-picture' | 'pair' | 'retry';
}
export function newMatchRound(): MatchRound {
  return {
    selected: null,
    matched: [],
    missed: [],
    correct: 0,
    wrongTarget: null,
    feedback: 'start',
  };
}
export function selectMatchPicture(
  state: MatchRound,
  source: string,
  ids: readonly string[],
): MatchRound {
  return !ids.includes(source) || state.matched.includes(source)
    ? state
    : { ...state, selected: source, wrongTarget: null, feedback: 'start' };
}
export function attemptMatch(
  state: MatchRound,
  source: string | null,
  target: string,
  ids: readonly string[],
): MatchRound {
  if (!ids.includes(target) || state.matched.includes(target)) return state;
  if (!source) return { ...state, feedback: 'choose-picture' };
  if (!ids.includes(source) || state.matched.includes(source)) return state;
  if (source === target)
    return {
      ...state,
      selected: null,
      matched: [...state.matched, source],
      correct: state.correct + (state.missed.includes(source) ? 0 : 1),
      wrongTarget: null,
      feedback: 'pair',
    };
  return {
    ...state,
    selected: source,
    missed: state.missed.includes(source) ? state.missed : [...state.missed, source],
    wrongTarget: target,
    feedback: 'retry',
  };
}
