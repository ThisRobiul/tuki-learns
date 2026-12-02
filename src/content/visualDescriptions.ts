import type { Language, Localized } from '../types';

// Picture questions carry information needed to answer. Give that information to
// assistive technology too; a screen reader's system emoji names may be in a
// different language. Repeated objects stay repeated so children can count them.
const descriptions: Record<string, Localized> = {
  '🥭': { bn: 'আম', en: 'Mango' },
  '🐟': { bn: 'মাছ', en: 'Fish' },
  '🍌': { bn: 'কলা', en: 'Banana' },
  '🏠': { bn: 'ঘর', en: 'House' },
  '🌼': { bn: 'ফুল', en: 'Flower' },
  '📖': { bn: 'খোলা বই', en: 'Open book' },
  '🐦': { bn: 'পাখি', en: 'Bird' },
  '🌍': { bn: 'পৃথিবী', en: 'Earth' },
  '🏞️': { bn: 'পাহাড়ের পাশে নদী', en: 'A river beside mountains' },
  '🍎': { bn: 'আপেল', en: 'Apple' },
  '🐱': { bn: 'বিড়াল', en: 'Cat' },
  '☀️': { bn: 'সূর্য', en: 'Sun' },
  '🌙': { bn: 'চাঁদ', en: 'Moon' },
  '🐶': { bn: 'কুকুর', en: 'Dog' },
  '⭐': { bn: 'তারা', en: 'Star' },
  '🫙': { bn: 'খালি পাত্র', en: 'Empty jar' },
  '🔺': { bn: 'ত্রিভুজ', en: 'Triangle' },
  '🟧': { bn: 'বর্গ', en: 'Square' },
  '🕒': { bn: 'তিনটা বাজানো ঘড়ি', en: 'Clock showing three o’clock' },
  '🔴': { bn: 'লাল বৃত্ত', en: 'Red circle' },
  '🟢': { bn: 'সবুজ বৃত্ত', en: 'Green circle' },
  '🔵': { bn: 'নীল বৃত্ত', en: 'Blue circle' },
  '🟣': { bn: 'বেগুনি বৃত্ত', en: 'Purple circle' },
  '🟡': { bn: 'হলুদ বৃত্ত', en: 'Yellow circle' },
  '🍊': { bn: 'কমলা', en: 'Orange' },
  '🍇': { bn: 'আঙুর', en: 'Grapes' },
  '🐇': { bn: 'খরগোশ', en: 'Rabbit' },
  '🥕': { bn: 'গাজর', en: 'Carrot' },
  '🥒': { bn: 'শসা', en: 'Cucumber' },
};

export function describeVisual(value: string, language: Language): string | undefined {
  const objects = value.trim().split(/\s+/u);
  if (!objects.length || objects.some((object) => !Object.hasOwn(descriptions, object)))
    return undefined;
  return objects.map((object) => descriptions[object][language]).join(', ');
}
