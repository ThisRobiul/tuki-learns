export type Language = 'bn' | 'en';
export type Level = 1 | 2 | 3;
export type Subject =
  'bangla' | 'english' | 'math' | 'world' | 'writing' | 'drawing' | 'games' | 'stories';
export interface Localized {
  bn: string;
  en: string;
}
export interface LearningCard {
  id: string;
  front: string;
  back: string;
  emoji: string;
  detail?: string;
  spoken?: string;
  spokenEn?: string;
}
export interface Question {
  id: string;
  prompt: Localized;
  choices: string[];
  answer: number;
  visual?: string;
  explanation?: Localized;
  audio?: string;
}
export interface Lesson {
  id: string;
  subject: 'bangla' | 'english' | 'math' | 'world';
  level: Level;
  title: Localized;
  description: Localized;
  icon: string;
  cards: LearningCard[];
  quiz: Question[];
}
export interface Story {
  id: string;
  level: Level;
  title: Localized;
  kind: 'story' | 'rhyme';
  emoji: string;
  paragraphs: Localized[];
  moral: Localized;
  questions: Question[];
}
export interface CompletionEvent {
  id: string;
  subject: Subject;
  title: string;
  correct: number;
  total: number;
}
export interface ActivityProps {
  language: Language;
  level: Level;
  onComplete: (event: CompletionEvent) => void;
  speak: (text: string, language?: Language, options?: { slow?: boolean }) => void;
}
