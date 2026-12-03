import { lessons, stories } from '../src/content/curriculum.ts';
import { vocabularyAudioPhrases } from '../src/content/vocabulary.ts';
import { getGameAudioPhrases } from '../src/features/games/engine.ts';
import { studioAudioPhrases } from '../src/features/studio/audioPhrases.ts';

export const normalizeAudioText = (text) => text.normalize('NFC').replace(/\s+/g, ' ').trim();

/** One transcript catalogue drives all generators and the release coverage check. */
export function getAudioCatalogue() {
  const entries = new Map();
  const add = (text, language) => {
    if (typeof text !== 'string' || !text.trim()) return;
    const phrase = normalizeAudioText(text);
    const key = `${language}:${phrase}`;
    entries.set(key, { key, text: phrase, language });
  };
  for (const lesson of lessons) {
    for (const card of lesson.cards) {
      add(card.spoken ?? `${card.front}। ${card.back}`, lesson.subject === 'english' ? 'en' : 'bn');
      add(card.spokenEn ?? card.spoken ?? card.back, lesson.subject === 'bangla' ? 'bn' : 'en');
    }
    for (const question of lesson.quiz) {
      add(question.prompt.bn, 'bn');
      add(question.prompt.en, 'en');
      if (question.audio)
        add(question.audio, /\p{Script=Bengali}/u.test(question.audio) ? 'bn' : 'en');
    }
  }
  for (const story of stories) {
    for (const paragraph of story.paragraphs) {
      add(paragraph.bn, 'bn');
      add(paragraph.en, 'en');
    }
    for (const question of story.questions) {
      add(question.prompt.bn, 'bn');
      add(question.prompt.en, 'en');
    }
  }
  for (const entry of [
    ...getGameAudioPhrases(),
    ...studioAudioPhrases,
    ...vocabularyAudioPhrases(),
  ])
    add(entry.text, entry.language);
  for (const [bn, en] of [
    ['দারুণ! ঠিক হয়েছে।', 'Lovely! You got it.'],
    ['আরেকবার চেষ্টা করে দেখি।', 'Let’s try another one.'],
    ['হ্যালো বন্ধু! চলো, একসঙ্গে শিখি।', 'Hello, little friend! Let’s learn together.'],
  ]) {
    add(bn, 'bn');
    add(en, 'en');
  }
  return [...entries.values()];
}
