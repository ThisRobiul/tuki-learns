import { afterEach, describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import LearningRouter from '../src/features/learning/LearningRouter';
import { InfoPage } from '../src/components/SupportingPages';
import { lessons, stories } from '../src/content/curriculum';
import {
  blankProfile,
  initialState,
  parseState,
  recordCompletion,
  totalStars,
} from '../src/core/progress';
import { completionId, games } from '../src/features/games/engine';
import type { Level } from '../src/types';

// Pure persistence + feature boundary integration: no browser/server is started.
describe('game completion through the actual persistence boundary', () => {
  it('round-trips every stable game ID through real backup parsing without losing earned work', () => {
    const state = initialState();
    let profile = state.profiles[0];
    for (const game of games)
      for (const level of [1, 2, 3] as Level[]) {
        const event = {
          id: completionId(game.id, level, 'bn'),
          title: game.title.bn,
          subject: 'games' as const,
          correct: 2,
          total: 3,
        };
        profile = recordCompletion(profile, event);
        profile = recordCompletion(profile, event);
      }
    const restored = parseState(JSON.parse(JSON.stringify({ ...state, profiles: [profile] })));
    expect(restored).not.toBeNull();
    expect(Object.keys(restored!.profiles[0].completed)).toHaveLength(24);
    expect(totalStars(restored!.profiles[0])).toBe(totalStars(profile));
    expect(
      Object.values(restored!.profiles[0].completed).every((record) => record.attempts === 2),
    ).toBe(true);
  });
  it('does not accept prototype keys from a JSON backup', () => {
    const state = initialState();
    const hostileRecords = JSON.parse(
      '{"__proto__":{"subject":"games","correct":1,"total":1},"constructor":{"subject":"games","correct":1,"total":1},"prototype":{"subject":"games","correct":1,"total":1}}',
    );
    state.profiles[0].completed = hostileRecords;
    const restored = parseState(state)!;
    expect(Object.keys(restored.profiles[0].completed)).toHaveLength(0);
    expect(Object.getPrototypeOf(restored.profiles[0].completed)).toBe(Object.prototype);
  });
  it('contains malformed numeric completion payloads before serializing them', () => {
    const result = recordCompletion(blankProfile(), {
      id: 'invalid-number',
      title: 'Test',
      subject: 'games',
      correct: Number.POSITIVE_INFINITY,
      total: Number.NaN,
    });
    expect(result.completed['invalid-number'].correct).toBe(0);
    expect(result.completed['invalid-number'].total).toBe(0);
    expect(JSON.stringify(result)).not.toContain('null');
  });
});

describe('audio failure recovery without network or browser', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.resetModules();
  });
  it('retries a transiently unavailable manifest on the next explicit listening request', async () => {
    vi.resetModules();
    const play = vi.fn().mockResolvedValue(undefined);
    class FakeAudio {
      playbackRate = 1;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      pause = vi.fn();
      play = play;
      constructor(public src: string) {}
    }
    vi.stubGlobal('window', {});
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('Audio', FakeAudio);
    const fetch = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('Temporarily offline'))
      .mockResolvedValueOnce({ ok: true, json: async () => ({ 'en:Apple': 'apple.mp3' }) });
    vi.stubGlobal('fetch', fetch);
    const audio = await import('../src/core/audio');
    const statuses: string[] = [];
    const unsubscribe = audio.subscribeAudio((status) => statuses.push(status.kind));
    await audio.speak('Apple', 'en');
    expect(statuses.at(-1)).toBe('unavailable');
    await audio.speak('Apple', 'en');
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(play).toHaveBeenCalledOnce();
    expect(statuses.at(-1)).toBe('fallback');
    audio.stopAudio();
    unsubscribe();
  });
  it('does not use a remote speech voice without the explicit preference', async () => {
    vi.resetModules();
    const speechSpeak = vi.fn();
    vi.stubGlobal('window', {
      speechSynthesis: {
        cancel: vi.fn(),
        getVoices: () => [{ lang: 'en-US', localService: false }],
        speak: speechSpeak,
      },
    });
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
    const audio = await import('../src/core/audio');
    await audio.speak('Private local practice', 'en');
    expect(speechSpeak).not.toHaveBeenCalled();
    audio.stopAudio();
  });
  it('uses bundled fallback when an explicitly chosen local speech voice reports playback blocked', async () => {
    vi.resetModules();
    const play = vi.fn().mockResolvedValue(undefined);
    class FakeAudio {
      playbackRate = 1;
      onended = null;
      onerror = null;
      pause = vi.fn();
      play = play;
      constructor(public src: string) {}
    }
    class FakeUtterance {
      voice: unknown;
      lang = '';
      rate = 1;
      pitch = 1;
      onstart: (() => void) | null = null;
      onend: (() => void) | null = null;
      onerror: ((event: { error: string }) => void) | null = null;
      constructor(public text: string) {}
    }
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
    vi.stubGlobal('window', {
      speechSynthesis: {
        cancel: vi.fn(),
        getVoices: () => [{ lang: 'en-US', localService: true }],
        speak: (utterance: FakeUtterance) => utterance.onerror?.({ error: 'not-allowed' }),
      },
    });
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('Audio', FakeAudio);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({ 'en:Apple': 'apple.mp3' }) }),
    );
    const audio = await import('../src/core/audio');
    audio.configureAudio({
      voice: true,
      sounds: true,
      speed: 0.9,
      remoteVoice: false,
      voiceSource: 'device',
    });
    await audio.speak('Apple', 'en');
    await vi.waitFor(() => expect(play).toHaveBeenCalledOnce());
    audio.stopAudio();
  });
});

describe('direct route boundaries', () => {
  const activity = {
    language: 'en' as const,
    level: 1 as const,
    onComplete: vi.fn(),
    speak: vi.fn(),
    navigate: vi.fn(),
    profile: blankProfile(),
  };
  it('does not render higher-level lessons or stories from a direct hash link', () => {
    const advancedLesson = lessons.find((lesson) => lesson.level === 3)!;
    const advancedStory = stories.find((story) => story.level > 1)!;
    const lessonMarkup = renderToStaticMarkup(
      createElement(LearningRouter, { ...activity, route: `/lesson/${advancedLesson.id}` }),
    );
    const storyMarkup = renderToStaticMarkup(
      createElement(LearningRouter, { ...activity, route: `/story/${advancedStory.id}` }),
    );
    expect(lessonMarkup).not.toContain('class="lesson-page"');
    expect(storyMarkup).not.toContain('class="story-reader"');
    expect(lessonMarkup).toContain('404');
    expect(storyMarkup).toContain('404');
  });
  it('renders an eligible direct lesson and unlocks the same advanced lesson at level 3', () => {
    const beginner = lessons.find((lesson) => lesson.level === 1)!;
    const advanced = lessons.find((lesson) => lesson.level === 3)!;
    expect(
      renderToStaticMarkup(
        createElement(LearningRouter, { ...activity, route: `/lesson/${beginner.id}` }),
      ),
    ).toContain('class="lesson-page"');
    expect(
      renderToStaticMarkup(
        createElement(LearningRouter, { ...activity, level: 3, route: `/lesson/${advanced.id}` }),
      ),
    ).toContain('class="lesson-page"');
  });
  it('treats inherited object keys and unknown information-page routes as a safe 404', () => {
    for (const page of ['__proto__', 'constructor', 'prototype', 'toString', 'unknown-route']) {
      expect(
        renderToStaticMarkup(createElement(InfoPage, { page, language: 'en', navigate: vi.fn() })),
      ).toContain('404');
    }
  });
});
