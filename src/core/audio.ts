import type { Language } from '../types';
import type { Settings } from './progress';
import { animalSounds } from '../content/animalSounds';
import { parseAudioManifest, resolveAudioSource, type AudioAsset } from './audioAssets';
export type AudioStatus = { text: string; kind: 'speaking' | 'fallback' | 'unavailable' | 'idle' };
type AudioPreferences = Pick<
  Settings,
  'voice' | 'sounds' | 'speed' | 'remoteVoice' | 'voiceSource'
>;
let settings: AudioPreferences = {
  voice: true,
  sounds: true,
  speed: 0.9,
  remoteVoice: false,
  voiceSource: 'recorded',
};
let player: HTMLAudioElement | null = null;
let currentId = 0;
let manifest: Record<string, AudioAsset> | null = null;
let releaseRecording: (() => void) | null = null;
let audioContext: AudioContext | null = null;
let lastStatus: AudioStatus = { text: '', kind: 'idle' };
const listeners = new Set<(s: AudioStatus) => void>();
function status(s: AudioStatus) {
  lastStatus = s;
  listeners.forEach((fn) => fn(s));
}
export function subscribeAudio(fn: (s: AudioStatus) => void) {
  listeners.add(fn);
  fn(lastStatus);
  return () => {
    listeners.delete(fn);
  };
}
export function configureAudio(
  next: Omit<AudioPreferences, 'voiceSource'> & Partial<Pick<AudioPreferences, 'voiceSource'>>,
) {
  settings = { ...next, voiceSource: next.voiceSource ?? 'recorded' };
  if (!next.voice) stopAudio();
}
export function normalizedText(text: string) {
  return text.normalize('NFC').replace(/\s+/g, ' ').trim();
}
export function stopAudio() {
  currentId++;
  player?.pause();
  player = null;
  releaseRecording?.();
  releaseRecording = null;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  status({ text: '', kind: 'idle' });
}
async function getManifest() {
  if (manifest) return manifest;
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}audio/manifest.json`);
    if (!r.ok) throw new Error('Audio manifest unavailable');
    const value: unknown = await r.json();
    manifest = parseAudioManifest(value);
  } catch {
    return {};
  }
  return manifest!;
}
export function availableVoices(language: Language) {
  if (!('speechSynthesis' in window)) return [];
  try {
    return window.speechSynthesis
      .getVoices()
      .filter((v) => v.lang.toLowerCase().startsWith(language === 'bn' ? 'bn' : 'en'));
  } catch {
    return [];
  }
}
export async function speak(text: string, language: Language = 'bn', options?: { slow?: boolean }) {
  stopAudio();
  if (!settings.voice) {
    status({
      text:
        language === 'bn'
          ? 'কথা বন্ধ আছে। শোনার জন্য উপরের স্পিকার বোতামে কথা চালু করো।'
          : 'Voice is off. Use the speaker button at the top to turn it on.',
      kind: 'unavailable',
    });
    return;
  }
  const id = currentId;
  const phrase = normalizedText(text);
  if (!phrase) return;
  const voices = availableVoices(language);
  const voice =
    settings.voiceSource === 'device'
      ? voices.find((v) => v.localService) ||
        (settings.remoteVoice && navigator.onLine ? voices[0] : undefined)
      : undefined;
  const playbackRate = Math.max(0.5, Math.min(1.25, settings.speed * (options?.slow ? 0.8 : 1)));
  let fallbackStarted = false;
  const fallback = async () => {
    if (id !== currentId || fallbackStarted) return;
    fallbackStarted = true;
    const map = await getManifest();
    if (id !== currentId) return;
    const file = map[`${language}:${phrase}`];
    if (!file) {
      status({
        text:
          language === 'bn'
            ? 'এই অংশের অডিও পাওয়া যাচ্ছে না। লেখাটি দেখে অনুশীলন করা যাবে।'
            : 'Audio for this part is unavailable. You can follow the words on screen.',
        kind: 'unavailable',
      });
      return;
    }
    let source: Awaited<ReturnType<typeof resolveAudioSource>>;
    try {
      source = await resolveAudioSource(file);
    } catch {
      if (id === currentId)
        status({
          text:
            language === 'bn'
              ? 'অডিও পাওয়া যায়নি। ইন্টারনেট থাকলে আবার শোনো, অথবা সেটিংসে অডিও সংরক্ষণ করো।'
              : 'Audio is unavailable. Try again while online, or save audio in Settings.',
          kind: 'unavailable',
        });
      return;
    }
    if (id !== currentId) {
      source.release();
      return;
    }
    releaseRecording = source.release;
    const recording = new Audio(source.url);
    player = recording;
    recording.playbackRate = playbackRate;
    recording.preservesPitch = true;
    let finished = false;
    recording.onended = () => {
      finished = true;
      source.release();
      if (id === currentId) status({ text: '', kind: 'idle' });
    };
    recording.onerror = () => {
      finished = true;
      source.release();
      if (id === currentId)
        status({
          text:
            language === 'bn'
              ? 'অডিওটি চালানো যায়নি। আবার শোনো, অথবা সেটিংসে অডিও সংরক্ষণ দেখে নাও।'
              : 'Audio could not play. Try again or check saved audio in Settings.',
          kind: 'unavailable',
        });
    };
    try {
      await recording.play();
      if (id === currentId && !finished) status({ text: phrase, kind: 'fallback' });
    } catch {
      source.release();
      if (id === currentId)
        status({
          text: language === 'bn' ? 'আবার শোনার বোতাম চাপো।' : 'Tap the listen button again.',
          kind: 'unavailable',
        });
    }
  };
  if (voice) {
    const utterance = new SpeechSynthesisUtterance(phrase);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = playbackRate;
    utterance.pitch = 1;
    let started = false;
    const watchdog = setTimeout(() => {
      if (!started && id === currentId) {
        window.speechSynthesis.cancel();
        void fallback();
      }
    }, 1700);
    utterance.onstart = () => {
      if (fallbackStarted || id !== currentId) return;
      started = true;
      clearTimeout(watchdog);
      if (id === currentId) status({ text: phrase, kind: 'speaking' });
    };
    utterance.onend = () => {
      clearTimeout(watchdog);
      if (id === currentId && !fallbackStarted) status({ text: '', kind: 'idle' });
    };
    utterance.onerror = (e) => {
      clearTimeout(watchdog);
      if (e.error !== 'canceled' && e.error !== 'interrupted' && id === currentId) void fallback();
    };
    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      clearTimeout(watchdog);
      await fallback();
    }
  } else await fallback();
}
export function playSuccess() {
  if (!settings.sounds) return;
  try {
    audioContext ??= new AudioContext();
    void audioContext.resume();
    const now = audioContext.currentTime;
    [523.25, 659.25, 783.99].forEach((frequency, i) => {
      const osc = audioContext!.createOscillator();
      const gain = audioContext!.createGain();
      osc.type = 'sine';
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0, now + i * 0.1);
      gain.gain.linearRampToValueAtTime(0.065, now + i * 0.1 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.22);
      osc.connect(gain);
      gain.connect(audioContext!.destination);
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.25);
    });
  } catch {
    /* Sound effects are optional. */
  }
}

/** Deliberate playback only; never substitute a spoken animal name for a real animal call. */
export async function playAnimalSound(
  animalId: string,
  language: Language = 'bn',
): Promise<boolean> {
  stopAudio();
  const sound = animalSounds.find((entry) => entry.id === animalId);
  if (!sound) return false;
  if (!settings.sounds) {
    status({
      text:
        language === 'bn'
          ? 'শব্দ বন্ধ আছে। সেটিংসে শব্দ চালু করলে ডাক শোনা যাবে।'
          : 'Sounds are off. Enable sounds in Settings to hear animal calls.',
      kind: 'unavailable',
    });
    return false;
  }
  const id = currentId;
  const recording = new Audio(`${import.meta.env.BASE_URL}sounds/${sound.file}`);
  player = recording;
  recording.volume = 0.75;
  recording.playbackRate = 1;
  let finished = false;
  recording.onended = () => {
    finished = true;
    if (id === currentId) status({ text: '', kind: 'idle' });
  };
  recording.onerror = () => {
    finished = true;
    if (id === currentId)
      status({
        text:
          language === 'bn'
            ? 'ডাকটি চালানো যায়নি। আবার চেষ্টা করো।'
            : 'The animal call could not play. Try again.',
        kind: 'unavailable',
      });
  };
  try {
    await recording.play();
    if (id !== currentId || finished) return false;
    status({ text: `animal:${animalId}`, kind: 'fallback' });
    return true;
  } catch {
    if (id === currentId)
      status({
        text:
          language === 'bn' ? 'ডাক শোনার বোতামে আবার চাপো।' : 'Tap the animal-call button again.',
        kind: 'unavailable',
      });
    return false;
  }
}
