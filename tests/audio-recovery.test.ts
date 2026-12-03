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
  const speechSpeak = vi.fn(speak);
  const players: Player[] = [];
  class Player {
    playbackRate = 1;
    preservesPitch = false;
    onended = null;
    onerror = null;
    pause = vi.fn();
    play = play;
    constructor(public src: string) {
      players.push(this);
    }
  }
  const cancel = vi.fn();
  vi.stubGlobal('window', {
    speechSynthesis: {
      cancel,
      getVoices: () => [{ lang: 'en-US', localService: true }],
      speak: speechSpeak,
    },
  });
  vi.stubGlobal('navigator', { onLine: true });
  vi.stubGlobal('SpeechSynthesisUtterance', Utterance);
  vi.stubGlobal('Audio', Player);
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => catalogue }));
  return { play, cancel, speechSpeak, players };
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
    audio.configureAudio({
      voice: true,
      sounds: true,
      speed: 0.9,
      remoteVoice: false,
      voiceSource: 'device',
    });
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
    audio.configureAudio({
      voice: true,
      sounds: true,
      speed: 0.9,
      remoteVoice: false,
      voiceSource: 'device',
    });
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

describe('recorded neural voice priority', () => {
  it('uses the bundled recording before an available local device voice', async () => {
    const env = environment((utterance) => utterance.onstart?.());
    const audio = await import('../src/core/audio');
    await audio.speak('Apple', 'en');
    expect(env.play).toHaveBeenCalledOnce();
    expect(env.speechSpeak).not.toHaveBeenCalled();
    expect(env.players[0].src).toContain('audio/apple.mp3');
    audio.stopAudio();
  });
  it('slows the recording without lowering its pitch', async () => {
    const env = environment(() => {});
    const audio = await import('../src/core/audio');
    audio.configureAudio({
      voice: true,
      sounds: true,
      speed: 1,
      remoteVoice: false,
      voiceSource: 'recorded',
    });
    await audio.speak('Apple', 'en', { slow: true });
    expect(env.players[0].playbackRate).toBe(0.8);
    expect(env.players[0].preservesPitch).toBe(true);
    audio.stopAudio();
  });
  it('reports a failed recording without silently switching to a device voice', async () => {
    const env = environment((utterance) => utterance.onstart?.());
    env.play.mockRejectedValue(new Error('Playback blocked'));
    const audio = await import('../src/core/audio');
    let latest = { text: '', kind: 'idle' };
    audio.subscribeAudio((value) => {
      latest = value;
    });
    await audio.speak('Apple', 'en');
    expect(latest.kind).toBe('unavailable');
    expect(env.speechSpeak).not.toHaveBeenCalled();
    audio.stopAudio();
  });
  it('honours an explicit local device-voice choice', async () => {
    const env = environment((utterance) => utterance.onstart?.());
    const audio = await import('../src/core/audio');
    audio.configureAudio({
      voice: true,
      sounds: true,
      speed: 1,
      remoteVoice: false,
      voiceSource: 'device',
    });
    await audio.speak('Apple', 'en');
    expect(env.speechSpeak).toHaveBeenCalledOnce();
    expect(env.play).not.toHaveBeenCalled();
    audio.stopAudio();
  });
  it('ignores a late successful play promise after the request is stopped', async () => {
    const env = environment(() => {});
    let resolvePlayback!: () => void;
    env.play.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolvePlayback = resolve;
        }),
    );
    const audio = await import('../src/core/audio');
    let latest = { text: '', kind: 'idle' };
    audio.subscribeAudio((value) => {
      latest = value;
    });
    const pending = audio.speak('Apple', 'en');
    await vi.waitFor(() => expect(env.players).toHaveLength(1));
    audio.stopAudio();
    resolvePlayback();
    await pending;
    expect(latest.kind).toBe('idle');
  });
  it('only plays a known real animal recording and respects the sound preference', async () => {
    const env = environment(() => {});
    const audio = await import('../src/core/audio');
    expect(await audio.playAnimalSound('../outside')).toBe(false);
    expect(env.play).not.toHaveBeenCalled();
    expect(await audio.playAnimalSound('cow')).toBe(true);
    expect(env.players[0].src).toContain('sounds/cow-cc0-v1.mp3');
    audio.configureAudio({ voice: true, sounds: false, speed: 1, remoteVoice: false });
    expect(await audio.playAnimalSound('cat')).toBe(false);
    expect(env.play).toHaveBeenCalledOnce();
  });
});
