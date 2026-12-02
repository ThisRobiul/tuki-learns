import type { Language } from '../../types';
const pairs: [string, string][] = [
  ['আর একটু লম্বা করে টানি।', 'Make a longer line.'],
  ['সবুজ বিন্দু থেকে শুরু করি।', 'Start at the green dot.'],
  ['দাগের শেষ বিন্দু পর্যন্ত যাই।', 'Follow the line all the way to the end.'],
  ['সবুজ থেকে কমলা বিন্দুর দিকে যাই।', 'Go from the green dot toward the orange dot.'],
  ['ধীরে ধীরে দাগের ওপর দিয়ে যাই।', 'Follow the guide slowly.'],
  ['পুরো দাগটি অনুসরণ করি।', 'Try to cover the whole guide.'],
  ['দারুণ! পুরো অক্ষরটি লিখেছ।', 'Lovely! You finished the whole character.'],
  ['হয়ে গেছে! এবার পরের দাগ।', 'Well done! Now the next stroke.'],
  [
    'সবুজ বিন্দু থেকে শুরু করো। দাগ ধরে কমলা বিন্দু পর্যন্ত লেখো।',
    'Start at the green dot. Follow the line to the orange dot.',
  ],
  [
    'হালকা অক্ষরটির ওপর আঙুল বা কলম দিয়ে লিখে দেখো।',
    'Write over the pale character with your finger or a pen.',
  ],
];
export const studioAudioPhrases: { text: string; language: Language }[] = pairs.flatMap(
  ([bn, en]) => [
    { text: bn, language: 'bn' as const },
    { text: en, language: 'en' as const },
  ],
);
