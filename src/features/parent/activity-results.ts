import { lessons, stories } from '../../content/curriculum';
import { vocabularyCategories } from '../../content/vocabulary';
import type { CompletionRecord } from '../../core/progress';
import type { Language, Level } from '../../types';
import { games, parseGameCompletion } from '../games/engine';

export type ActivityMetric = 'practice' | 'first-attempt' | 'validated-strokes';
export type ActivityFilter = 'all' | 'lessons' | 'games' | 'creative' | 'stories';
export interface ActivityPresentation {
  title: string;
  metric: ActivityMetric;
  route: string;
  level?: Level;
  practiceLanguage?: Language;
}
/** Old memory records contain luck-based scores. Never present those as demonstrated skill. */
export function activityPresentation(
  record: CompletionRecord,
  language: Language,
): ActivityPresentation {
  const game = parseGameCompletion(record.id);
  const lesson = lessons.find((item) => item.id === record.id);
  const story = stories.find((item) => item.id === record.id);
  const metric: ActivityMetric =
    record.subject === 'drawing' || record.total === 0 || game?.game === 'memory'
      ? 'practice'
      : record.subject === 'writing'
        ? 'validated-strokes'
        : 'first-attempt';
  const vocabulary = /^vocabulary-([a-z]+)-match$/.exec(record.id);
  if (vocabulary) {
    const category = vocabularyCategories.find((item) => item.id === vocabulary[1]);
    if (category)
      return {
        title: `${category.title[language]} · ${language === 'bn' ? 'শব্দ মিল' : 'Word match'}`,
        metric,
        route: `/explore/${category.id}`,
      };
  }
  if (game)
    return {
      title: games.find((item) => item.id === game.game)!.title[language],
      metric,
      route: `/games/${game.game}${game.practiceLanguage ? `/${game.practiceLanguage}` : ''}`,
      level: game.level,
      practiceLanguage: game.practiceLanguage,
    };
  if (lesson)
    return {
      title: lesson.title[language],
      metric,
      route: `/lesson/${lesson.id}`,
      level: lesson.level,
    };
  if (story)
    return {
      title: story.title[language],
      metric,
      route: `/story/${story.id}`,
      level: story.level,
    };
  const route =
    record.subject === 'writing' ||
    record.subject === 'drawing' ||
    record.subject === 'games' ||
    record.subject === 'stories'
      ? `/${record.subject}`
      : `/learn/${record.subject}`;
  return { title: record.title, metric, route };
}
export function needsMorePractice(record: CompletionRecord): boolean {
  return (
    activityPresentation(record, 'en').metric === 'first-attempt' &&
    record.total > 0 &&
    record.correct / record.total < 0.8
  );
}
export function filterActivity(record: CompletionRecord, filter: ActivityFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'lessons':
      return ['bangla', 'english', 'math', 'world'].includes(record.subject);
    case 'games':
      return record.subject === 'games';
    case 'creative':
      return record.subject === 'writing' || record.subject === 'drawing';
    case 'stories':
      return record.subject === 'stories';
  }
}
export function recentActivityResults(records: readonly CompletionRecord[]): CompletionRecord[] {
  return [...records].sort(
    (a, b) => (Date.parse(b.practicedAt) || 0) - (Date.parse(a.practicedAt) || 0),
  );
}
