import type { Point } from './tracing';
export interface InkStroke {
  points: Point[];
  color: string;
  width: number;
  eraser: boolean;
  guided: boolean;
}
export interface WritingHistory {
  ink: InkStroke[];
  redo: InkStroke[];
  saved: boolean;
}
export type WritingAction =
  { type: 'append'; stroke: InkStroke } | { type: 'undo' | 'redo' | 'clear' | 'recorded' };
export const emptyWriting = (): WritingHistory => ({ ink: [], redo: [], saved: false });
export function writingReducer(state: WritingHistory, action: WritingAction): WritingHistory {
  switch (action.type) {
    case 'clear':
      return emptyWriting();
    case 'recorded':
      return { ...state, saved: true };
    case 'append':
      if (action.stroke.eraser && !state.ink.some((stroke) => !stroke.eraser)) return state;
      return { ink: [...state.ink, action.stroke], redo: [], saved: false };
    case 'undo':
      return state.ink.length
        ? {
            ink: state.ink.slice(0, -1),
            redo: [...state.redo, state.ink[state.ink.length - 1]],
            saved: false,
          }
        : state;
    case 'redo':
      return state.redo.length
        ? {
            ink: [...state.ink, state.redo[state.redo.length - 1]],
            redo: state.redo.slice(0, -1),
            saved: false,
          }
        : state;
  }
}
/** Keep long touch scribbles bounded without silently discarding the beginning or endpoint. */
export function appendInkPoint(points: Point[], point: Point, limit = 2048): Point[] {
  const previous = points[points.length - 1];
  if (previous && Math.hypot(point.x - previous.x, point.y - previous.y) < 1) return points;
  const retained =
    points.length < limit
      ? points
      : points.filter((_, index) => index % 2 === 0 || index === points.length - 1);
  return [...retained, point];
}
export function tabDestination(key: string, at: number, total: number): number | null {
  if (key === 'ArrowRight') return (at + 1) % total;
  if (key === 'ArrowLeft') return (at - 1 + total) % total;
  if (key === 'Home') return 0;
  if (key === 'End') return total - 1;
  return null;
}
