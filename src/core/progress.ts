import type { CompletionEvent, Language, Level, Subject } from '../types';
export const STORAGE_KEY = 'tuki-learning-v1';
export interface CompletionRecord extends CompletionEvent {
  attempts: number;
  completedAt: string;
  practicedAt: string;
}
export interface Profile {
  id: string;
  nickname: string;
  avatar: string;
  level: Level;
  completed: Record<string, CompletionRecord>;
  dailySeconds: Record<string, number>;
}
export interface Settings {
  language: Language;
  voice: boolean;
  sounds: boolean;
  speed: number;
  dailyLimit: number;
  breakAfter: number;
  remoteVoice: boolean;
  voiceSource: 'recorded' | 'device';
}
export interface AppState {
  schemaVersion: 1;
  activeProfile: string;
  profiles: Profile[];
  settings: Settings;
  onboarding: boolean;
}
export interface ProgressRepository {
  load(): AppState;
  save(state: AppState): boolean;
}
export const subjects: Subject[] = [
  'bangla',
  'english',
  'math',
  'world',
  'writing',
  'drawing',
  'games',
  'stories',
];
export function localDay(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function blankProfile(
  id = 'friend-1',
  nickname = 'ছোট্ট বন্ধু',
  level: Level = 1,
  avatar = 'rabbit',
): Profile {
  return { id, nickname, avatar, level, completed: {}, dailySeconds: {} };
}
export function initialState(): AppState {
  return {
    schemaVersion: 1,
    activeProfile: 'friend-1',
    profiles: [blankProfile()],
    settings: {
      language: 'bn',
      voice: true,
      sounds: true,
      speed: 0.9,
      dailyLimit: 20,
      breakAfter: 10,
      remoteVoice: false,
      voiceSource: 'recorded',
    },
    onboarding: false,
  };
}
export function starsFor(record: Pick<CompletionRecord, 'correct' | 'total'>) {
  if (record.total === 0) return 1;
  const ratio = record.correct / record.total;
  return ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
}
export function totalStars(profile: Profile) {
  return Object.values(profile.completed).reduce((sum, x) => sum + starsFor(x), 0);
}
export function recordCompletion(
  profile: Profile,
  event: CompletionEvent,
  now = new Date().toISOString(),
): Profile {
  const practiceOnly = /^game-memory-level-[123]$/.test(event.id);
  const total =
    !practiceOnly && Number.isFinite(event.total) ? Math.max(0, Math.floor(event.total)) : 0;
  const correct = Number.isFinite(event.correct)
    ? Math.max(0, Math.min(total, Math.floor(event.correct)))
    : 0;
  const previous = profile.completed[event.id];
  const eventScore = total === 0 ? 0 : correct / total;
  const previousScore = previous && previous.total ? previous.correct / previous.total : -1;
  const best =
    !practiceOnly && previous && previousScore > eventScore
      ? { correct: previous.correct, total: previous.total }
      : { correct, total };
  return {
    ...profile,
    completed: {
      ...profile.completed,
      [event.id]: {
        ...event,
        ...best,
        attempts: (previous?.attempts ?? 0) + 1,
        completedAt: previous?.completedAt ?? now,
        practicedAt: now,
      },
    },
  };
}
function obj(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}
function finite(v: unknown, min: number, max: number, fallback: number) {
  return typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
}
function str(v: unknown, max: number, fallback = '') {
  return typeof v === 'string' ? v.slice(0, max) : fallback;
}
export function parseState(raw: unknown): AppState | null {
  if (
    !obj(raw) ||
    raw.schemaVersion !== 1 ||
    !Array.isArray(raw.profiles) ||
    raw.profiles.length < 1 ||
    raw.profiles.length > 6
  )
    return null;
  const base = initialState();
  const profiles: Profile[] = [];
  for (const candidate of raw.profiles) {
    if (
      !obj(candidate) ||
      typeof candidate.id !== 'string' ||
      !/^[-a-zA-Z0-9_]{1,80}$/.test(candidate.id) ||
      profiles.some((p) => p.id === candidate.id)
    )
      return null;
    const level: Level = candidate.level === 2 ? 2 : candidate.level === 3 ? 3 : 1;
    const p = blankProfile(
      candidate.id,
      str(candidate.nickname, 24, 'ছোট্ট বন্ধু'),
      level,
      ['rabbit', 'fox', 'bear', 'cat'].includes(String(candidate.avatar))
        ? String(candidate.avatar)
        : 'rabbit',
    );
    if (obj(candidate.completed))
      for (const [key, c] of Object.entries(candidate.completed).slice(0, 5000)) {
        if (
          ['__proto__', 'constructor', 'prototype'].includes(key) ||
          !/^[-a-zA-Z0-9_]{1,100}$/.test(key) ||
          !obj(c) ||
          !subjects.includes(c.subject as Subject)
        )
          continue;
        const total = /^game-memory-level-[123]$/.test(key)
          ? 0
          : Math.floor(finite(c.total, 0, 200, 0));
        p.completed[key] = {
          id: key,
          subject: c.subject as Subject,
          title: str(c.title, 150),
          total,
          correct: Math.floor(finite(c.correct, 0, total, 0)),
          attempts: Math.floor(finite(c.attempts, 1, 100000, 1)),
          completedAt: str(c.completedAt, 30),
          practicedAt: str(c.practicedAt, 30),
        };
      }
    if (obj(candidate.dailySeconds))
      for (const [day, seconds] of Object.entries(candidate.dailySeconds).slice(-400))
        if (/^\d{4}-\d{2}-\d{2}$/.test(day))
          p.dailySeconds[day] = Math.floor(finite(seconds, 0, 86400, 0));
    profiles.push(p);
  }
  const s = obj(raw.settings) ? raw.settings : {};
  return {
    ...base,
    profiles,
    activeProfile: profiles.some((p) => p.id === raw.activeProfile)
      ? String(raw.activeProfile)
      : profiles[0].id,
    onboarding: raw.onboarding === true,
    settings: {
      language: s.language === 'en' ? 'en' : 'bn',
      voice: s.voice !== false,
      sounds: s.sounds !== false,
      speed: finite(s.speed, 0.6, 1.25, 0.9),
      dailyLimit: finite(s.dailyLimit, 5, 60, 20),
      breakAfter: finite(s.breakAfter, 3, 30, 10),
      remoteVoice: s.remoteVoice === true,
      voiceSource: s.voiceSource === 'device' ? 'device' : 'recorded',
    },
  };
}
export const localRepository: ProgressRepository = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (parseState(JSON.parse(raw)) ?? initialState()) : initialState();
    } catch {
      return initialState();
    }
  },
  save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  },
};
export function accuracyFor(profile: Profile, subject: Subject) {
  const entries = Object.values(profile.completed).filter(
    (x) => x.subject === subject && x.total > 0,
  );
  const total = entries.reduce((s, x) => s + x.total, 0);
  return total ? Math.round((entries.reduce((s, x) => s + x.correct, 0) / total) * 100) : null;
}
export function numberText(n: number, language: Language) {
  return language === 'bn' ? String(n).replace(/\d/g, (c) => '০১২৩৪৫৬৭৮৯'[Number(c)]) : String(n);
}
export function downloadFile(data: Blob, name: string) {
  const url = URL.createObjectURL(data);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
