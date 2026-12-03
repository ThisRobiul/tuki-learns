import { describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { blankProfile, initialState, type CompletionRecord } from '../../core/progress';
import {
  activityPresentation,
  filterActivity,
  needsMorePractice,
  recentActivityResults,
} from './activity-results';
import ParentPage from './ParentPage';

const record = (changes: Partial<CompletionRecord> = {}): CompletionRecord => ({
  id: 'game-math-level-2',
  title: 'পুরোনো বাংলা শিরোনাম',
  subject: 'games',
  correct: 2,
  total: 6,
  attempts: 3,
  completedAt: '2026-12-02T11:00:00Z',
  practicedAt: '2026-12-02T11:00:00Z',
  ...changes,
});

describe('honest parent results and actionable review', () => {
  it('does not turn older luck-based memory scores into an ability or needs-practice claim', () => {
    const memory = record({ id: 'game-memory-level-1', correct: 0, total: 3 });
    expect(activityPresentation(memory, 'en').metric).toBe('practice');
    expect(needsMorePractice(memory)).toBe(false);
    expect(
      activityPresentation(
        record({ id: 'writing-a', subject: 'writing', correct: 3, total: 3 }),
        'en',
      ).metric,
    ).toBe('validated-strokes');
    expect(activityPresentation(record({ id: 'drawing', subject: 'drawing' }), 'en').metric).toBe(
      'practice',
    );
  });
  it('resumes the correct stored game, teaching language and level without changing UI language', () => {
    const english = activityPresentation(record({ id: 'game-words-level-3-en' }), 'bn');
    expect(english.route).toBe('/games/words/en');
    expect(english.level).toBe(3);
    expect(english.practiceLanguage).toBe('en');
    expect(english.title).toBe('শব্দের জাদু');
    expect(activityPresentation(record({ id: 'game-words-level-3-en' }), 'en').title).toBe(
      'Word workshop',
    );
  });
  it('continues to flag genuine first-attempt quiz difficulty and filters without losing records', () => {
    const low = record();
    expect(needsMorePractice(low)).toBe(true);
    expect(needsMorePractice(record({ correct: 6 }))).toBe(false);
    expect(filterActivity(low, 'games')).toBe(true);
    expect(filterActivity(low, 'lessons')).toBe(false);
    expect(filterActivity(record({ subject: 'writing' }), 'creative')).toBe(true);
  });
  it('sorts recent practice safely without modifying saved records', () => {
    const original = [
      record({ id: 'old', practicedAt: 'invalid' }),
      record({ id: 'new', practicedAt: '2026-12-03T12:00:00Z' }),
    ];
    expect(recentActivityResults(original).map((item) => item.id)).toEqual(['new', 'old']);
    expect(original[0].id).toBe('old');
  });
  it('reopens vocabulary results in the right topic and keeps the first-attempt metric', () => {
    const vocabulary = record({
      id: 'vocabulary-body-match',
      subject: 'world',
      correct: 4,
      total: 6,
    });
    expect(activityPresentation(vocabulary, 'en')).toMatchObject({
      route: '/explore/body',
      metric: 'first-attempt',
    });
    expect(activityPresentation(vocabulary, 'bn').title).toContain('শরীর');
    expect(filterActivity(vocabulary, 'lessons')).toBe(true);
  });
  it('renders legacy memory as participation in both normal and print reports, not a zero score', () => {
    const profile = blankProfile();
    profile.completed.memory = record({ id: 'game-memory-level-1', correct: 0, total: 3 });
    const state = { ...initialState(), profiles: [profile] };
    state.settings.language = 'en';
    const html = renderToStaticMarkup(
      createElement(ParentPage, {
        state,
        profile,
        setState: vi.fn(),
        addProfile: vi.fn(),
        setLevel: vi.fn(),
        navigate: vi.fn(),
      }),
    );
    expect(html).toContain('Memory garden');
    expect(html).toContain('Practice participation');
    expect(html).not.toContain('0 / 3');
    expect(html).toContain('Practice again');
  });
});
