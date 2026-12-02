import { afterEach, describe, expect, it, vi } from 'vitest';

class Utterance {
  voice: unknown;
  lang = '';
  rate = 1;
  pitch = 1;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: ((event: { error: string }) => void) | null = null;
  constructor(public text: string) {}
}

function environment(
  speak: (utterance: Utterance) => void,
  catalogue = { 'en:Apple': 'apple.mp3' },
) {
  const play = vi.fn().mockResolvedValue(undefined);
  class Player {
    playbackRate = 1;
    onended = null;
    onerror = null;
    pause = vi.fn();
    play = play;
    constructor(public src: string) {}
  }
  const cancel = vi.fn();
  vi.stubGlobal('window', {
    speechSynthesis: {
      cancel,
      getVoices: () => [{ lang: 'en-US', localService: true }],
      speak,
    },
  });
  vi.stubGlobal('navigator', { onLine: true });
  vi.stubGlobal('SpeechSynthesisUtterance', Utterance);
  vi.stubGlobal('Audio', Player);
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => catalogue }));
  return { play, cancel };
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

describe('speech fallback regressions', () => {
  it('explains a muted listening request without reporting that audio was heard', async () => {
    const { play } = environment(() => {});
    const audio = await import('../src/core/audio');
    let latest = { text: '', kind: 'idle' };
    audio.subscribeAudio((status) => {
      latest = status;
    });
    audio.configureAudio({ voice: false, sounds: true, speed: 0.9, remoteVoice: false });
    await audio.speak('Apple', 'en');
    expect(latest.kind).toBe('unavailable');
    expect(latest.text).toContain('Voice is off');
    expect(play).not.toHaveBeenCalled();
  });
  it('plays bundled audio when a browser throws synchronously from speak', async () => {
    const { play } = environment(() => {
      throw new Error('Speech engine unavailable');
    });
    const audio = await import('../src/core/audio');
    const events: string[] = [];
    audio.subscribeAudio((status) => events.push(status.kind));
    await audio.speak('Apple', 'en');
    expect(play).toHaveBeenCalledOnce();
    expect(events.at(-1)).toBe('fallback');
    audio.stopAudio();
  });

  it('starts one fallback when timeout cancellation also reports a speech error', async () => {
    vi.useFakeTimers();
    let active: Utterance | undefined;
    const { play, cancel } = environment((utterance) => {
      active = utterance;
    });
    cancel.mockImplementation(() => active?.onerror?.({ error: 'audio-busy' }));
    const audio = await import('../src/core/audio');
    const events: string[] = [];
    audio.subscribeAudio((status) => events.push(status.kind));
    await audio.speak('Apple', 'en');
    await vi.advanceTimersByTimeAsync(1800);
    expect(play).toHaveBeenCalledOnce();
    active?.onend?.();
    expect(events.at(-1)).toBe('fallback');
    audio.stopAudio();
  });

  it('rejects an audio catalogue filename that escapes the bundled audio directory', async () => {
    const { play } = environment(
      () => {
        throw new Error('Use fallback');
      },
      { 'en:Apple': '../outside.mp3' },
    );
    const audio = await import('../src/core/audio');
    const events: string[] = [];
    audio.subscribeAudio((status) => events.push(status.kind));
    await audio.speak('Apple', 'en');
    expect(play).not.toHaveBeenCalled();
    expect(events.at(-1)).toBe('unavailable');
    audio.stopAudio();
  });
});
