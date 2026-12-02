import type { Language } from '../types';
import type { Settings } from './progress';
export type AudioStatus = { text: string; kind: 'speaking' | 'fallback' | 'unavailable' | 'idle' };
let settings: Pick<Settings, 'voice' | 'sounds' | 'speed' | 'remoteVoice'> = {
  voice: true,
  sounds: true,
  speed: 0.9,
  remoteVoice: false,
};
let player: HTMLAudioElement | null = null;
let currentId = 0;
let manifest: Record<string, string> | null = null;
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
export function configureAudio(next: typeof settings) {
  settings = next;
  if (!next.voice) stopAudio();
}
export function normalizedText(text: string) {
  return text.normalize('NFC').replace(/\s+/g, ' ').trim();
}
export function stopAudio() {
  currentId++;
  player?.pause();
  player = null;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  status({ text: '', kind: 'idle' });
}
async function getManifest() {
  if (manifest) return manifest;
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}audio/manifest.json`);
    if (!r.ok) throw new Error('Audio manifest unavailable');
    const value: unknown = await r.json();
    if (!value || typeof value !== 'object' || Array.isArray(value))
      throw new Error('Invalid audio catalogue');
    manifest = Object.fromEntries(
      Object.entries(value).filter(
        ([key, file]) =>
          /^(bn|en):/.test(key) && typeof file === 'string' && /^[a-zA-Z0-9_-]+\.mp3$/.test(file),
      ),
    ) as Record<string, string>;
  } catch {
    return {};
  }
  return manifest!;
}
export function availableVoices(language: Language) {
  if (!('speechSynthesis' in window)) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith(language === 'bn' ? 'bn' : 'en'));
}
export async function speak(text: string, language: Language = 'bn') {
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
    voices.find((v) => v.localService) ||
    (settings.remoteVoice && navigator.onLine ? voices[0] : undefined);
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
    player = new Audio(`${import.meta.env.BASE_URL}audio/${file}`);
    player.playbackRate = settings.speed / 0.9;
    player.onended = () => {
      if (id === currentId) status({ text: '', kind: 'idle' });
    };
    player.onerror = () => {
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
      await player.play();
      if (id === currentId) status({ text: phrase, kind: 'fallback' });
    } catch {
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
    utterance.rate = settings.speed;
    utterance.pitch = 1.05;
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
