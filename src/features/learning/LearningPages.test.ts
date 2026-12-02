import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { lessons, stories } from '../../content/curriculum';
import { LessonPage, Quiz, StoryPage } from './LearningPages';

const activity = {
  language: 'en' as const,
  level: 3 as const,
  speak: vi.fn(),
  onComplete: vi.fn(),
  navigate: vi.fn(),
};

describe('learning presentation regressions', () => {
  it('keeps the lesson quiz mounted in a hidden pane while reviewing cards and shows the phonics guidance', () => {
    const lesson = lessons.find((item) => item.id === 'en-sounds')!;
    const html = renderToStaticMarkup(createElement(LessonPage, { ...activity, lesson }));
    expect(html).toContain('Hear each example word and say its first sound with an adult.');
    expect(html).toContain('<div hidden=""><div class="quiz-workspace">');
    expect(html).toContain('en-sounds-q-1-prompt');
  });

  it('allows rereading with a retained quiz and uses rhyme-specific copy for rhymes', () => {
    const story = stories.find((item) => item.id === 'rhyme-colors')!;
    const html = renderToStaticMarkup(createElement(StoryPage, { ...activity, story }));
    expect(html).toContain('Read &amp; listen');
    expect(html).toContain('Think &amp; answer');
    expect(html).toContain('Let’s think about the rhyme');
    expect(html).toContain('<div hidden=""><div class="quiz-workspace">');
    expect(html).toContain('class="story-paper" lang="en"');
  });

  it('exposes picture clues to assistive technology in the chosen language', () => {
    const questions = lessons.find((item) => item.id === 'math-count')!.quiz;
    const html = renderToStaticMarkup(
      createElement(Quiz, { questions, language: 'bn', speak: vi.fn(), onDone: vi.fn() }),
    );
    expect(html).toContain('class="question-visual" role="img" aria-label="আপেল, আপেল, আপেল"');
    expect(html).toContain('role="group" aria-labelledby="math-count-q-1-prompt"');
  });

  it('renders an empty quiz safely without submitting an invented completion', () => {
    const onDone = vi.fn();
    const html = renderToStaticMarkup(
      createElement(Quiz, { questions: [], language: 'en', speak: vi.fn(), onDone }),
    );
    expect(html).toContain('There are no questions in this lesson yet.');
    expect(html).not.toContain('NaN');
    expect(onDone).not.toHaveBeenCalled();
  });
});
