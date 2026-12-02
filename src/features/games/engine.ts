import type { Language, Level, Localized } from '../../types';

export type GameId =
  'memory' | 'matching' | 'letters' | 'listening' | 'words' | 'math' | 'shapes' | 'patterns';
export type ArtKind =
  | 'apple'
  | 'fish'
  | 'house'
  | 'sun'
  | 'bird'
  | 'flower'
  | 'cat'
  | 'tree'
  | 'circle'
  | 'square'
  | 'triangle'
  | 'rectangle'
  | 'star'
  | 'heart';
export interface Picture {
  id: ArtKind;
  name: Localized;
  color: string;
}
export interface Choice {
  id: string;
  label: string;
  art?: ArtKind;
  color?: string;
  big?: string;
}
export interface GameQuestion {
  id: string;
  prompt: Localized;
  display?: string;
  art?: ArtKind;
  choices: Choice[];
  answer: string;
  audio?: string;
  audioLanguage?: Language;
  hint?: string;
  explanation?: Localized;
}
export interface GameInfo {
  id: GameId;
  title: Localized;
  description: Localized;
  tag: Localized;
  color: string;
  art: ArtKind;
  rounds: string;
}

export const games: GameInfo[] = [
  {
    id: 'memory',
    title: { bn: 'মনে রাখি, মিল খুঁজি', en: 'Memory garden' },
    description: {
      bn: 'কার্ড উল্টে একই ছবির জোড়া খুঁজে বের করি।',
      en: 'Turn the cards and discover the matching pairs.',
    },
    tag: { bn: 'মনে রাখা', en: 'Remember' },
    color: '#eee9ff',
    art: 'flower',
    rounds: '3–6',
  },
  {
    id: 'matching',
    title: { bn: 'ছবি আর শব্দ', en: 'Picture partners' },
    description: {
      bn: 'ছবির সঙ্গে তার নামটি মিলিয়ে দিই।',
      en: 'Connect each little picture to its name.',
    },
    tag: { bn: 'শব্দ শেখা', en: 'Vocabulary' },
    color: '#e1f2ed',
    art: 'apple',
    rounds: '3–6',
  },
  {
    id: 'letters',
    title: { bn: 'বর্ণ গোয়েন্দা', en: 'Letter detective' },
    description: {
      bn: 'চেনা বর্ণের সঠিক সঙ্গীটি খুঁজে নিই।',
      en: 'Find the letter that belongs with the clue.',
    },
    tag: { bn: 'বাংলা ও ইংরেজি', en: 'Bangla & English' },
    color: '#fff0d7',
    art: 'sun',
    rounds: '6',
  },
  {
    id: 'listening',
    title: { bn: 'শুনি আর চিনি', en: 'Listen & discover' },
    description: {
      bn: 'নামটি শুনে সঠিক ছবিতে আলতো চাপ দিই।',
      en: 'Listen to a word and choose its picture.',
    },
    tag: { bn: 'মন দিয়ে শোনা', en: 'Listening' },
    color: '#e8f0ff',
    art: 'bird',
    rounds: '6',
  },
  {
    id: 'words',
    title: { bn: 'শব্দের জাদু', en: 'Word workshop' },
    description: {
      bn: 'হারিয়ে যাওয়া বর্ণ বসিয়ে শব্দ তৈরি করি।',
      en: 'Bring the missing letter back to its word.',
    },
    tag: { bn: 'বানান', en: 'Spelling' },
    color: '#fce8ed',
    art: 'cat',
    rounds: '6',
  },
  {
    id: 'math',
    title: { bn: 'সংখ্যার অভিযান', en: 'Number adventure' },
    description: {
      bn: 'গুনি, হিসাব করি, ছোট ছোট ধাঁধা মেলাই।',
      en: 'Count, calculate, and solve little puzzles.',
    },
    tag: { bn: 'গণিত', en: 'Mathematics' },
    color: '#e5f2fa',
    art: 'star',
    rounds: '6',
  },
  {
    id: 'shapes',
    title: { bn: 'রং আর আকৃতি', en: 'Colors & shapes' },
    description: {
      bn: 'রং ও আকৃতি দেখে সঠিকটি চিনে নিই।',
      en: 'Explore cheerful colors and familiar shapes.',
    },
    tag: { bn: 'দেখে চেনা', en: 'Observe' },
    color: '#fff0e5',
    art: 'triangle',
    rounds: '6',
  },
  {
    id: 'patterns',
    title: { bn: 'এর পরে কী?', en: 'What comes next?' },
    description: {
      bn: 'ছবি ও সংখ্যার সাজানো ধারা পূরণ করি।',
      en: 'Discover what belongs next in the pattern.',
    },
    tag: { bn: 'যুক্তি ও ক্রম', en: 'Patterns' },
    color: '#e9f4dd',
    art: 'tree',
    rounds: '6',
  },
];

export const pictures: Picture[] = [
  { id: 'apple', name: { bn: 'আপেল', en: 'Apple' }, color: '#ec705b' },
  { id: 'fish', name: { bn: 'মাছ', en: 'Fish' }, color: '#5c9fd5' },
  { id: 'house', name: { bn: 'বাড়ি', en: 'House' }, color: '#e6a84a' },
  { id: 'sun', name: { bn: 'সূর্য', en: 'Sun' }, color: '#efbe4d' },
  { id: 'bird', name: { bn: 'পাখি', en: 'Bird' }, color: '#7caf94' },
  { id: 'flower', name: { bn: 'ফুল', en: 'Flower' }, color: '#b08aca' },
  { id: 'cat', name: { bn: 'বিড়াল', en: 'Cat' }, color: '#e3a371' },
  { id: 'tree', name: { bn: 'গাছ', en: 'Tree' }, color: '#6d9f7f' },
];

export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let n = state;
    n = Math.imul(n ^ (n >>> 15), n | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle<T>(values: readonly T[], random: () => number = Math.random): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function numberLabel(value: number, language: Language): string {
  return language === 'bn'
    ? String(value).replace(/\d/g, (n) => '০১২৩৪৫৬৭৮৯'[Number(n)])
    : String(value);
}
export const pairCount = (level: Level): number => (level === 1 ? 3 : level === 2 ? 4 : 6);
export function makePairs(level: Level, random: () => number = Math.random): Picture[] {
  return shuffle(pictures, random).slice(0, pairCount(level));
}
function picks(
  correct: Choice,
  alternatives: Choice[],
  count: number,
  random: () => number,
): Choice[] {
  return shuffle(
    [
      correct,
      ...shuffle(
        alternatives.filter((x) => x.id !== correct.id),
        random,
      ).slice(0, count - 1),
    ],
    random,
  );
}
function numericChoices(
  answer: number,
  language: Language,
  random: () => number,
  count = 4,
): Choice[] {
  const candidates = new Set<number>([answer]);
  const offsets = shuffle([-1, 1, -2, 2, -3, 3, -5, 5, -10, 10], random);
  for (const offset of offsets) {
    if (answer + offset >= 0) candidates.add(answer + offset);
    if (candidates.size >= count) break;
  }
  let fallback = 0;
  while (candidates.size < count) candidates.add(fallback++);
  return shuffle([...candidates], random).map((n) => ({
    id: String(n),
    label: numberLabel(n, language),
    big: numberLabel(n, language),
  }));
}
export interface MathProblem {
  a: number;
  b: number;
  operator: '+' | '−' | '×' | '÷';
  answer: number;
}
export function makeMathProblem(level: Level, index: number, random: () => number): MathProblem {
  const int = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
  if (level === 1) {
    const a = int(1, 3),
      b = int(1, 5 - a);
    return { a, b, operator: '+', answer: a + b };
  }
  if (level === 2) {
    const a = int(2, 15),
      b = int(1, index % 2 ? a : 20 - a);
    return index % 2
      ? { a, b, operator: '−', answer: a - b }
      : { a, b, operator: '+', answer: a + b };
  }
  switch (index % 4) {
    case 0: {
      const a = int(11, 60),
        b = int(5, 39);
      return { a, b, operator: '+', answer: a + b };
    }
    case 1: {
      const a = int(20, 99),
        b = int(1, a);
      return { a, b, operator: '−', answer: a - b };
    }
    case 2: {
      const a = int(2, 10),
        b = int(2, 10);
      return { a, b, operator: '×', answer: a * b };
    }
    default: {
      const b = int(2, 10),
        answer = int(1, 10);
      return { a: answer * b, b, operator: '÷', answer };
    }
  }
}
export function makeMathQuestions(
  level: Level,
  language: Language,
  random: () => number = Math.random,
): GameQuestion[] {
  return Array.from({ length: 6 }, (_, i) => {
    const p = makeMathProblem(level, i, random);
    const expression = `${numberLabel(p.a, language)} ${p.operator} ${numberLabel(p.b, language)}`;
    const display =
      level === 1 && i % 2 === 0 ? `${'● '.repeat(p.a)}+ ${'● '.repeat(p.b)}` : `${expression} = ?`;
    return {
      id: `math-${i}`,
      prompt: {
        bn: level === 1 && i % 2 === 0 ? 'সব মিলিয়ে কয়টি গোল আছে?' : 'হিসাব করে উত্তরটি বেছে নাও।',
        en:
          level === 1 && i % 2 === 0
            ? 'How many dots are there altogether?'
            : 'Work it out and choose an answer.',
      },
      display,
      choices: numericChoices(p.answer, language, random, level === 1 ? 3 : 4),
      answer: String(p.answer),
      explanation: {
        bn: `${numberLabel(p.a, 'bn')} ${p.operator} ${numberLabel(p.b, 'bn')} = ${numberLabel(p.answer, 'bn')}`,
        en: `${p.a} ${p.operator} ${p.b} = ${p.answer}`,
      },
    };
  });
}

const bnVowels = ['অ', 'আ', 'ই', 'ঈ', 'উ', 'ঊ', 'ঋ', 'এ', 'ঐ', 'ও', 'ঔ'];
const bnConsonants = [
  'ক',
  'খ',
  'গ',
  'ঘ',
  'ঙ',
  'চ',
  'ছ',
  'জ',
  'ঝ',
  'ঞ',
  'ট',
  'ঠ',
  'ড',
  'ঢ',
  'ণ',
  'ত',
  'থ',
  'দ',
  'ধ',
  'ন',
  'প',
  'ফ',
  'ব',
  'ভ',
  'ম',
  'য',
  'র',
  'ল',
  'শ',
  'ষ',
  'স',
  'হ',
];
const enAlphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export function makeLetterQuestions(
  level: Level,
  language: Language,
  random: () => number = Math.random,
): GameQuestion[] {
  const letters =
    language === 'bn' ? (level === 1 ? bnVowels : [...bnVowels, ...bnConsonants]) : enAlphabet;
  const selected = shuffle(letters, random).slice(0, 6);
  return selected.map((letter, i) => {
    const lowercase = language === 'en' && level > 1;
    const answerLetter = lowercase ? letter.toLowerCase() : letter;
    const correct: Choice = { id: answerLetter, label: answerLetter, big: answerLetter };
    return {
      id: `letter-${i}`,
      prompt: lowercase
        ? {
            bn: 'বড় হাতের অক্ষরটির ছোট হাতের সঙ্গী কোনটি?',
            en: 'Which lowercase letter belongs with this capital?',
          }
        : { bn: 'একই বর্ণটি খুঁজে বের করো।', en: 'Find the matching letter.' },
      display: letter,
      choices: picks(
        correct,
        letters.map((x) => {
          const value = lowercase ? x.toLowerCase() : x;
          return { id: value, label: value, big: value };
        }),
        level === 1 ? 3 : 4,
        random,
      ),
      answer: answerLetter,
    };
  });
}
export function makeListeningQuestions(
  level: Level,
  language: Language,
  random: () => number = Math.random,
): GameQuestion[] {
  return shuffle(pictures, random)
    .slice(0, 6)
    .map((picture, i) => ({
      id: `listening-${i}`,
      prompt: {
        bn: 'নামটি শোনো, তারপর সঠিক ছবিটি খুঁজে নাও।',
        en: 'Listen to the word, then find its picture.',
      },
      audio: picture.name[language],
      audioLanguage: language,
      hint: picture.name[language],
      choices: picks(
        { id: picture.id, label: picture.name[language], art: picture.id },
        pictures.map((p) => ({ id: p.id, label: p.name[language], art: p.id })),
        level === 1 ? 3 : 4,
        random,
      ),
      answer: picture.id,
    }));
}
interface WordClue {
  display: string;
  word: string;
  letter: string;
  choices: string[];
  level: Level;
  art?: ArtKind;
}
export const wordClues: Record<Language, WordClue[]> = {
  bn: [
    { display: 'আ _', word: 'আম', letter: 'ম', choices: ['ম', 'ক', 'র'], level: 1 },
    { display: 'জ _', word: 'জল', letter: 'ল', choices: ['ল', 'ন', 'ত'], level: 1 },
    { display: 'ব _', word: 'বল', letter: 'ল', choices: ['ল', 'স', 'দ'], level: 1 },
    { display: 'ঘ _', word: 'ঘর', letter: 'র', choices: ['র', 'প', 'য'], level: 1, art: 'house' },
    { display: 'ব _', word: 'বন', letter: 'ন', choices: ['ন', 'গ', 'হ'], level: 1, art: 'tree' },
    { display: 'ফ _', word: 'ফল', letter: 'ল', choices: ['ল', 'ত', 'থ'], level: 1, art: 'apple' },
    { display: 'ক _ ম', word: 'কলম', letter: 'ল', choices: ['ল', 'খ', 'জ', 'ছ'], level: 2 },
    {
      display: 'মা _',
      word: 'মাছ',
      letter: 'ছ',
      choices: ['ছ', 'ন', 'ল', 'র'],
      level: 2,
      art: 'fish',
    },
    { display: 'আ _ ল', word: 'আসল', letter: 'স', choices: ['স', 'ত', 'ব', 'ম'], level: 2 },
    { display: 'আ _ র', word: 'আদর', letter: 'দ', choices: ['দ', 'ছ', 'প', 'থ'], level: 2 },
    { display: 'ন _ ম', word: 'নরম', letter: 'র', choices: ['র', 'ঠ', 'ঘ', 'ট'], level: 2 },
    { display: 'গ _ ম', word: 'গরম', letter: 'র', choices: ['র', 'ল', 'ফ', 'খ'], level: 2 },
    { display: 'অ _ গর', word: 'অজগর', letter: 'জ', choices: ['জ', 'ছ', 'শ', 'ম'], level: 3 },
    { display: 'আনা _ স', word: 'আনারস', letter: 'র', choices: ['র', 'ল', 'ক', 'ট'], level: 3 },
    { display: 'জ _ গণ', word: 'জনগণ', letter: 'ন', choices: ['ন', 'ব', 'দ', 'র'], level: 3 },
    { display: 'স _ ল', word: 'সফল', letter: 'ফ', choices: ['ফ', 'দ', 'হ', 'ঙ'], level: 3 },
    { display: 'অ _ সর', word: 'অবসর', letter: 'ব', choices: ['ব', 'চ', 'ত', 'য'], level: 3 },
    { display: 'ক _ ল', word: 'কমল', letter: 'ম', choices: ['ম', 'হ', 'ধ', 'ভ'], level: 3 },
  ],
  en: [
    { display: 'C _ T', word: 'CAT', letter: 'A', choices: ['A', 'I', 'O'], level: 1, art: 'cat' },
    { display: 'S _ N', word: 'SUN', letter: 'U', choices: ['U', 'A', 'E'], level: 1, art: 'sun' },
    { display: 'D _ G', word: 'DOG', letter: 'O', choices: ['O', 'X', 'Z'], level: 1 },
    { display: 'H _ T', word: 'HAT', letter: 'A', choices: ['A', 'X', 'Z'], level: 1 },
    { display: 'B _ S', word: 'BUS', letter: 'U', choices: ['U', 'X', 'Z'], level: 1 },
    { display: 'P _ N', word: 'PEN', letter: 'E', choices: ['E', 'X', 'Z'], level: 1 },
    {
      display: 'F I _ H',
      word: 'FISH',
      letter: 'S',
      choices: ['S', 'T', 'R', 'L'],
      level: 2,
      art: 'fish',
    },
    {
      display: 'T R _ E',
      word: 'TREE',
      letter: 'E',
      choices: ['E', 'A', 'I', 'U'],
      level: 2,
      art: 'tree',
    },
    {
      display: 'B I _ D',
      word: 'BIRD',
      letter: 'R',
      choices: ['R', 'M', 'L', 'N'],
      level: 2,
      art: 'bird',
    },
    { display: 'M I _ K', word: 'MILK', letter: 'L', choices: ['L', 'S', 'T', 'Z'], level: 2 },
    { display: 'B O _ K', word: 'BOOK', letter: 'O', choices: ['O', 'U', 'A', 'E'], level: 2 },
    { display: 'F R _ G', word: 'FROG', letter: 'O', choices: ['O', 'E', 'X', 'Z'], level: 2 },
    {
      display: 'A P P _ E',
      word: 'APPLE',
      letter: 'L',
      choices: ['L', 'R', 'S', 'N'],
      level: 3,
      art: 'apple',
    },
    {
      display: 'H O U _ E',
      word: 'HOUSE',
      letter: 'S',
      choices: ['S', 'M', 'R', 'T'],
      level: 3,
      art: 'house',
    },
    {
      display: 'F L O W _ R',
      word: 'FLOWER',
      letter: 'E',
      choices: ['E', 'A', 'I', 'U'],
      level: 3,
      art: 'flower',
    },
    {
      display: 'P L A _ T',
      word: 'PLANT',
      letter: 'N',
      choices: ['N', 'L', 'M', 'R'],
      level: 3,
      art: 'tree',
    },
    { display: 'W A _ E R', word: 'WATER', letter: 'T', choices: ['T', 'S', 'R', 'L'], level: 3 },
    {
      display: 'S C H O _ L',
      word: 'SCHOOL',
      letter: 'O',
      choices: ['O', 'E', 'A', 'I'],
      level: 3,
    },
  ],
};
/** Meaning clues make the intended word unambiguous: e.g. আ_ could otherwise be আম or আর. */
export const wordMeanings: Record<Language, Record<string, Localized>> = {
  bn: {
    আম: { bn: 'গ্রীষ্মের একটি মিষ্টি ফল।', en: 'A sweet summer fruit: mango.' },
    জল: { bn: 'পানির আরেক নাম।', en: 'Another Bengali word for water.' },
    বল: {
      bn: 'ফুটবল খেলায় লাথি দিই যে গোল জিনিসে।',
      en: 'The round thing we kick when playing football.',
    },
    ঘর: { bn: 'বাড়ির একটি কক্ষ।', en: 'A room in a home.' },
    বন: { bn: 'অনেক গাছপালার প্রাকৃতিক জায়গা।', en: 'A forest with many trees.' },
    ফল: {
      bn: 'আম, কলা ও আপেল এই খাবারের দলে পড়ে।',
      en: 'Mangoes, bananas and apples are this kind of food.',
    },
    কলম: { bn: 'এটি দিয়ে কালি ব্যবহার করে লিখি।', en: 'We write with ink using this.' },
    মাছ: {
      bn: 'পানিতে সাঁতার কাটা এই প্রাণীর পাখনা আছে।',
      en: 'This animal swims in water and has fins.',
    },
    আসল: { bn: 'নকল নয়, যা সত্যিকারের।', en: 'Real or genuine; the opposite of fake.' },
    আদর: { bn: 'ভালোবাসা দিয়ে কাছে টেনে নেওয়া।', en: 'Affection and loving care.' },
    নরম: { bn: 'তুলোর মতো কোমল, শক্ত নয়।', en: 'Soft like cotton; the opposite of hard.' },
    গরম: { bn: 'ঠান্ডার বিপরীত।', en: 'The opposite of cold.' },
    অজগর: { bn: 'বড় আকারের এক ধরনের সাপ।', en: 'A large snake called a python.' },
    আনারস: {
      bn: 'খসখসে খোসা আর মাথায় পাতার মুকুটওয়ালা ফল।',
      en: 'A fruit with a rough skin and a leafy crown.',
    },
    জনগণ: { bn: 'একটি দেশের সাধারণ মানুষ।', en: 'The people of a country.' },
    সফল: { bn: 'লক্ষ্যে পৌঁছেছে যে চেষ্টা।', en: 'A successful effort that reaches its goal.' },
    অবসর: { bn: 'কাজের ফাঁকে পাওয়া সময়।', en: 'Free time between tasks.' },
    কমল: { bn: 'পদ্মফুলের আরেক নাম।', en: 'Another Bengali name for a lotus flower.' },
  },
  en: {
    CAT: { bn: 'মিউ মিউ ডাকে যে প্রাণী।', en: 'An animal that says meow.' },
    SUN: { bn: 'দিনে আলো দেয় আকাশের এই তারা।', en: 'The star that gives us daylight.' },
    DOG: { bn: 'ঘেউ ঘেউ ডাকে যে প্রাণী।', en: 'An animal that barks.' },
    HAT: { bn: 'মাথায় পরার টুপি।', en: 'Something we wear on our head.' },
    BUS: {
      bn: 'অনেক যাত্রী নিয়ে চলে এই সড়কের গাড়ি।',
      en: 'A road vehicle carrying many passengers.',
    },
    PEN: { bn: 'কালি দিয়ে লেখার জিনিস।', en: 'Something we write with using ink.' },
    FISH: {
      bn: 'পানিতে থাকে, পাখনা দিয়ে সাঁতার কাটে।',
      en: 'It lives in water and swims with fins.',
    },
    TREE: { bn: 'কাণ্ড, ডাল আর পাতা আছে এই বড় গাছের।', en: 'A plant with a trunk and branches.' },
    BIRD: { bn: 'পালক আর ঠোঁট আছে এই প্রাণীর।', en: 'An animal with feathers and a beak.' },
    MILK: { bn: 'গরু থেকে পাওয়া সাদা পানীয়।', en: 'A white drink that can come from a cow.' },
    BOOK: { bn: 'অনেক পৃষ্ঠা একসঙ্গে, পড়ার জন্য।', en: 'Pages held together for us to read.' },
    FROG: { bn: 'লাফাতে পারে, ব্যাঙের ইংরেজি নাম।', en: 'A jumping animal that croaks.' },
    APPLE: { bn: 'আপেলের ইংরেজি নাম।', en: 'A round fruit that can be red or green.' },
    HOUSE: { bn: 'মানুষের থাকার জন্য তৈরি বাড়ি।', en: 'A building people live in.' },
    FLOWER: { bn: 'গাছের রঙিন পাপড়িওয়ালা অংশ।', en: 'The part of a plant with petals.' },
    PLANT: { bn: 'শিকড়, কাণ্ড ও পাতাওয়ালা জীব।', en: 'A living thing with roots and leaves.' },
    WATER: { bn: 'তৃষ্ণা মেটাতে পান করি।', en: 'The clear liquid we drink when thirsty.' },
    SCHOOL: {
      bn: 'শিক্ষকের কাছে শিখতে যাই যেখানে।',
      en: 'A place where children learn with teachers.',
    },
  },
};
export function makeWordQuestions(
  level: Level,
  language: Language,
  random: () => number = Math.random,
): GameQuestion[] {
  return shuffle(
    wordClues[language].filter((x) => x.level === level),
    random,
  )
    .slice(0, 6)
    .map((clue, i) => ({
      id: `word-${i}`,
      prompt: {
        bn: `${wordMeanings[language][clue.word].bn} ফাঁকা জায়গায় কোন বর্ণটি বসবে?`,
        en: `${wordMeanings[language][clue.word].en} Which letter completes the word?`,
      },
      display: clue.display,
      art: clue.art,
      choices: shuffle(clue.choices, random).map((letter) => ({
        id: letter,
        label: letter,
        big: letter,
      })),
      answer: clue.letter,
      explanation: { bn: `শব্দটি হলো: ${clue.word}`, en: `The word is ${clue.word}.` },
    }));
}
const colors = [
  { id: 'red', value: '#e95959', name: { bn: 'লাল', en: 'red' } },
  { id: 'blue', value: '#3e84ce', name: { bn: 'নীল', en: 'blue' } },
  { id: 'yellow', value: '#edbd38', name: { bn: 'হলুদ', en: 'yellow' } },
  { id: 'green', value: '#4d9964', name: { bn: 'সবুজ', en: 'green' } },
  { id: 'purple', value: '#9968b4', name: { bn: 'বেগুনি', en: 'purple' } },
  { id: 'orange', value: '#e58b35', name: { bn: 'কমলা', en: 'orange' } },
];
const shapes: { id: ArtKind; name: Localized }[] = [
  { id: 'circle', name: { bn: 'বৃত্ত', en: 'circle' } },
  { id: 'square', name: { bn: 'বর্গক্ষেত্র', en: 'square' } },
  { id: 'triangle', name: { bn: 'ত্রিভুজ', en: 'triangle' } },
  { id: 'rectangle', name: { bn: 'আয়তক্ষেত্র', en: 'rectangle' } },
];
export function makeShapeQuestions(
  level: Level,
  language: Language,
  random: () => number = Math.random,
): GameQuestion[] {
  const selectedColors = shuffle(colors.slice(0, level === 1 ? 4 : 6), random).slice(0, 3);
  const result: GameQuestion[] = selectedColors.map((color, i) => ({
    id: `color-${i}`,
    prompt: { bn: `${color.name.bn} রঙের গোলটি কোনটি?`, en: `Which circle is ${color.name.en}?` },
    choices: picks(
      { id: color.id, label: color.name[language], art: 'circle', color: color.value },
      colors.map((c) => ({
        id: c.id,
        label: c.name[language],
        art: 'circle' as ArtKind,
        color: c.value,
      })),
      level === 1 ? 3 : 4,
      random,
    ),
    answer: color.id,
  }));
  shuffle(shapes, random)
    .slice(0, 3)
    .forEach((shape, i) =>
      result.push({
        id: `shape-${i}`,
        prompt:
          level === 3 && shape.id === 'triangle'
            ? { bn: 'কোন আকৃতির তিনটি বাহু আছে?', en: 'Which shape has three sides?' }
            : { bn: `${shape.name.bn} কোনটি?`, en: `Which shape is a ${shape.name.en}?` },
        choices: picks(
          { id: shape.id, label: shape.name[language], art: shape.id },
          shapes.map((s) => ({ id: s.id, label: s.name[language], art: s.id })),
          level === 1 ? 3 : 4,
          random,
        ),
        answer: shape.id,
      }),
    );
  return shuffle(result, random);
}
export function makePatternQuestions(
  level: Level,
  language: Language,
  random: () => number = Math.random,
): GameQuestion[] {
  const symbols = ['●', '▲', '■', '★'];
  return Array.from({ length: 6 }, (_, i) => {
    if (level === 1 || (level === 2 && i < 3)) {
      const [a, b, c] = shuffle(symbols, random);
      const pattern = level === 1 ? [a, b, a, b, a] : i % 2 ? [a, a, b, a, a] : [a, b, c, a, b];
      const answer = level === 1 || i % 2 ? b : c;
      return {
        id: `pattern-${i}`,
        prompt: {
          bn: 'সাজানো ধারায় এরপর কোনটি আসবে?',
          en: 'What comes next in this repeating pattern?',
        },
        display: `${pattern.join('  ')}  ?`,
        choices: shuffle(symbols.slice(0, 4), random).map((s) => ({
          id: s,
          label:
            s === '●'
              ? language === 'bn'
                ? 'গোল'
                : 'circle'
              : s === '▲'
                ? language === 'bn'
                  ? 'ত্রিভুজ'
                  : 'triangle'
                : s === '■'
                  ? language === 'bn'
                    ? 'বর্গ'
                    : 'square'
                  : language === 'bn'
                    ? 'তারা'
                    : 'star',
          big: s,
        })),
        answer,
      };
    }
    const step = level === 2 ? (i % 2 ? 2 : 1) : [2, 3, 5, 10][i % 4];
    const start = Math.floor(random() * 5) + (level === 3 ? 2 : 0);
    const values = Array.from({ length: 4 }, (_, j) => start + j * step);
    const answer = start + 4 * step;
    return {
      id: `pattern-${i}`,
      prompt: {
        bn: 'সংখ্যার ধারায় পরের সংখ্যাটি কত?',
        en: 'Which number comes next in the sequence?',
      },
      display: `${values.map((n) => numberLabel(n, language)).join(' · ')} · ?`,
      choices: numericChoices(answer, language, random),
      answer: String(answer),
      explanation: {
        bn: `প্রতিবার ${numberLabel(step, 'bn')} করে বাড়ছে।`,
        en: `Add ${step} each time.`,
      },
    };
  });
}
export function buildQuestions(
  id: GameId,
  level: Level,
  language: Language,
  seed: number,
): GameQuestion[] {
  const random = seededRandom(seed);
  switch (id) {
    case 'letters':
      return makeLetterQuestions(level, language, random);
    case 'listening':
      return makeListeningQuestions(level, language, random);
    case 'words':
      return makeWordQuestions(level, language, random);
    case 'math':
      return makeMathQuestions(level, language, random);
    case 'shapes':
      return makeShapeQuestions(level, language, random);
    case 'patterns':
      return makePatternQuestions(level, language, random);
    default:
      return [];
  }
}
export function completionId(id: GameId, level: Level, language: Language): string {
  const languageSpecific = ['letters', 'listening', 'words', 'matching'].includes(id);
  return `game-${id}-level-${level}${languageSpecific ? `-${language}` : ''}`;
}

/** Complete local speech catalogue for build-time offline fallback generation. */
export function getGameAudioPhrases(): { text: string; language: Language }[] {
  const phrases = new Map<string, { text: string; language: Language }>();
  const add = (text: string, language: Language) =>
    phrases.set(`${language}:${text}`, { text, language });
  for (const language of ['bn', 'en'] as const) {
    for (const picture of pictures) add(picture.name[language], language);
    add(language === 'bn' ? 'দারুণ! তুমি পেরেছ।' : 'Lovely! You found it.', language);
    for (const contentLanguage of ['bn', 'en'] as const)
      for (const level of [1, 2, 3] as const) {
        for (const game of games)
          for (let seed = 0; seed < 30; seed++) {
            for (const question of buildQuestions(game.id, level, contentLanguage, seed))
              add(question.prompt[language], language);
          }
      }
  }
  return [...phrases.values()];
}

export interface AttemptState {
  attempted: boolean;
  assisted: boolean;
  solved: boolean;
  awarded: boolean;
  listened: boolean;
}
export function freshAttempt(): AttemptState {
  return { attempted: false, assisted: false, solved: false, awarded: false, listened: false };
}
export function revealHint(state: AttemptState): AttemptState {
  return state.solved ? state : { ...state, assisted: true };
}
export function answerAttempt(
  state: AttemptState,
  isCorrect: boolean,
  requiresListening = false,
): AttemptState {
  if (state.solved) return state;
  return {
    ...state,
    attempted: true,
    solved: isCorrect,
    awarded:
      isCorrect && !state.attempted && !state.assisted && (!requiresListening || state.listened),
  };
}

export function parseGameCompletion(
  id: string,
): { game: GameId; level: Level; practiceLanguage?: Language } | null {
  const match = /^game-([a-z]+)-level-([123])(?:-(bn|en))?$/.exec(id);
  const game = match && games.find((item) => item.id === match[1]);
  if (!match || !game) return null;
  return {
    game: game.id,
    level: Number(match[2]) as Level,
    ...(match[3] ? { practiceLanguage: match[3] as Language } : {}),
  };
}
/** Hidden-card discovery involves chance; completed memory rounds are participation, not accuracy. */
export function progressResult(
  game: GameId,
  result: { correct: number; total: number },
): { correct: number; total: number } {
  return game === 'memory' ? { correct: 0, total: 0 } : { ...result };
}
