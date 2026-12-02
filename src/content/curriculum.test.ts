import { describe, expect, it } from 'vitest';
import { lessons, stories } from './curriculum';
import { describeVisual } from './visualDescriptions';

const normalized = (value: string) => value.normalize('NFC').trim();
const westernDigits = (value: string) =>
  value.replace(/[০-৯]/g, (digit) => String('০১২৩৪৫৬৭৮৯'.indexOf(digit)));
const byId = (id: string) => {
  const value = lessons.find((lesson) => lesson.id === id);
  if (!value) throw new Error(`Required released lesson missing: ${id}`);
  return value;
};

describe('curriculum content integrity', () => {
  it('uses globally unique stable IDs for lessons, cards, stories and questions', () => {
    const ids = [
      ...lessons.flatMap((lesson) => [
        lesson.id,
        ...lesson.cards.map((card) => card.id),
        ...lesson.quiz.map((question) => question.id),
      ]),
      ...stories.flatMap((story) => [story.id, ...story.questions.map((question) => question.id)]),
    ];
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => /^[a-z0-9-]+$/.test(id))).toBe(true);
  });

  it('provides meaningful learn-and-practise content in every subject and age band', () => {
    for (const subject of ['bangla', 'english', 'math', 'world']) {
      for (const level of [1, 2, 3]) {
        expect(
          lessons.some((lesson) => lesson.subject === subject && lesson.level === level),
          `${subject} level ${level}`,
        ).toBe(true);
      }
    }
    for (const lesson of lessons) {
      expect(lesson.cards.length, lesson.id).toBeGreaterThanOrEqual(3);
      expect(lesson.quiz.length, lesson.id).toBeGreaterThanOrEqual(3);
      expect(lesson.title.bn.trim().length).toBeGreaterThan(0);
      expect(lesson.title.en.trim().length).toBeGreaterThan(0);
      for (const card of lesson.cards) {
        expect(card.front.trim().length, card.id).toBeGreaterThan(0);
        expect(card.back.trim().length, card.id).toBeGreaterThan(0);
      }
    }
  });

  it('has valid, unambiguous answer keys with no repeated choice text', () => {
    const questions = [
      ...lessons.flatMap((lesson) => lesson.quiz),
      ...stories.flatMap((story) => story.questions),
    ];
    for (const question of questions) {
      expect(Number.isInteger(question.answer), question.id).toBe(true);
      expect(question.answer, question.id).toBeGreaterThanOrEqual(0);
      expect(question.answer, question.id).toBeLessThan(question.choices.length);
      expect(question.choices.length, question.id).toBeGreaterThanOrEqual(3);
      expect(new Set(question.choices.map(normalized)).size, question.id).toBe(
        question.choices.length,
      );
      expect(question.prompt.bn.trim().length, question.id).toBeGreaterThan(0);
      expect(question.prompt.en.trim().length, question.id).toBeGreaterThan(0);
    }
  });

  it('includes the complete ordered Bangla vowel and traditional consonant/sign sets', () => {
    expect(byId('bn-vowels').cards.map((card) => card.front)).toEqual([
      'অ',
      'আ',
      'ই',
      'ঈ',
      'উ',
      'ঊ',
      'ঋ',
      'এ',
      'ঐ',
      'ও',
      'ঔ',
    ]);
    expect(byId('bn-consonants').cards.map((card) => normalized(card.front))).toEqual(
      'ক খ গ ঘ ঙ চ ছ জ ঝ ঞ ট ঠ ড ঢ ণ ত থ দ ধ ন প ফ ব ভ ম য র ল শ ষ স হ ড় ঢ় য় ৎ ং ঃ ঁ'
        .split(' ')
        .map(normalized),
    );
    expect(byId('bn-kar').cards).toHaveLength(10);
  });

  it('covers both English alphabets without missing or duplicated letters', () => {
    expect(
      byId('en-alphabet')
        .cards.map((card) => card.front)
        .join(''),
    ).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    expect(
      byId('en-lowercase')
        .cards.map((card) => card.front)
        .join(''),
    ).toBe('abcdefghijklmnopqrstuvwxyz');
  });

  it('teaches every numeral from zero through one hundred in the number lessons', () => {
    expect(byId('math-count').cards.map((card) => Number(westernDigits(card.front)))).toEqual(
      Array.from({ length: 11 }, (_, i) => i),
    );
    expect(byId('math-11-20').cards.map((card) => Number(westernDigits(card.front)))).toEqual(
      Array.from({ length: 10 }, (_, i) => i + 11),
    );
    const hundred = byId('math-hundred').cards.flatMap((card) =>
      card.back.split(' · ').map((n) => Number(westernDigits(n))),
    );
    expect(hundred).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  });

  it('independently checks arithmetic equations on learning cards and numeric quiz keys', () => {
    let checked = 0;
    const calculate = (a: number, operator: string, b: number) => {
      if (operator === '+') return a + b;
      if (operator === '−') return a - b;
      if (operator === '×') return a * b;
      if (operator === '÷') return a / b;
      throw new Error(`Unknown operator ${operator}`);
    };
    for (const lesson of lessons.filter((item) => item.subject === 'math')) {
      for (const card of lesson.cards) {
        const match = westernDigits(card.front).match(/^(\d+)\s*([+−×÷])\s*(\d+)\s*=\s*(\d+)$/);
        if (!match) continue;
        expect(calculate(Number(match[1]), match[2], Number(match[3])), card.id).toBe(
          Number(match[4]),
        );
        checked++;
      }
      for (const question of lesson.quiz) {
        const match = westernDigits(question.prompt.bn).match(/^(\d+)\s*([+−×÷])\s*(\d+)\s*=/);
        if (!match) continue;
        expect(Number(westernDigits(question.choices[question.answer])), question.id).toBe(
          calculate(Number(match[1]), match[2], Number(match[3])),
        );
        checked++;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(30);
  });

  it('pairs weekdays correctly and keeps solar-system answer at eight planets', () => {
    const days = byId('world-week').cards;
    expect(days.map((card) => card.front)).toEqual([
      'শনিবার',
      'রবিবার',
      'সোমবার',
      'মঙ্গলবার',
      'বুধবার',
      'বৃহস্পতিবার',
      'শুক্রবার',
    ]);
    expect(days.map((card) => card.back)).toEqual([
      'Saturday',
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
    ]);
    const planets = byId('world-space').quiz[0];
    expect(planets.choices[planets.answer]).toBe('৮');
  });

  it('includes original bilingual stories with comprehension questions', () => {
    expect(stories.filter((story) => story.kind === 'story')).toHaveLength(4);
    expect(stories.filter((story) => story.kind === 'rhyme')).toHaveLength(2);
    for (const story of stories) {
      expect(story.paragraphs.length).toBeGreaterThanOrEqual(3);
      expect(story.questions.length).toBeGreaterThanOrEqual(3);
      for (const paragraph of story.paragraphs) {
        expect(paragraph.bn.trim().length).toBeGreaterThan(15);
        expect(paragraph.en.trim().length).toBeGreaterThan(15);
      }
    }
  });

  it('provides language-clean spoken text instead of reading mixed UI labels', () => {
    for (const lesson of lessons) {
      for (const card of lesson.cards) {
        expect(card.spoken?.trim().length, card.id).toBeGreaterThan(0);
        expect(card.spokenEn?.trim().length, card.id).toBeGreaterThan(0);
        if (lesson.subject !== 'english') expect(card.spoken, card.id).not.toMatch(/[A-Za-z]/);
        if (lesson.subject !== 'bangla')
          expect(card.spokenEn, card.id).not.toMatch(/[\u0980-\u09ff]/);
      }
    }
  });

  it('names Bangla signs explicitly and keeps Bangla question audio in Bangla', () => {
    const consonants = byId('bn-consonants').cards;
    expect(consonants.find((card) => card.front === 'ং')?.spoken).toContain('অনুস্বার');
    expect(consonants.find((card) => card.front === 'ঃ')?.spoken).toContain('বিসর্গ');
    expect(consonants.find((card) => card.front === 'ঁ')?.spoken).toContain('চন্দ্রবিন্দু');
    expect(consonants.find((card) => card.front === 'ৎ')?.spoken).toContain('খণ্ড ত');
    for (const lesson of lessons.filter((item) => item.subject === 'bangla')) {
      expect(
        lesson.quiz.every((question) => question.audio === question.prompt.bn),
        lesson.id,
      ).toBe(true);
    }
  });

  it('keeps complete Bengali explanation phrases together in narration', () => {
    for (const id of [
      'math-shapes',
      'math-patterns',
      'world-body',
      'world-transport',
      'world-family',
      'world-bangla-months',
      'world-bangladesh',
      'world-space',
      'world-feelings',
    ]) {
      for (const card of byId(id).cards) {
        const explanation = card.back.split(' · ').find((part) => /\p{Script=Bengali}/u.test(part));
        expect(explanation, card.id).toBeDefined();
        expect(card.spoken, card.id).toContain(explanation!);
      }
    }
    for (const lesson of lessons)
      for (const card of lesson.cards) {
        expect(card.spoken, card.id).not.toMatch(/[।.!?]\s*[।.!?]/u);
        expect(card.spokenEn, card.id).not.toMatch(/[।.!?]\s*[।.!?]/u);
      }
    for (const card of byId('math-multiply').cards)
      expect(card.spoken, card.id).not.toMatch(/[+=×]/u);
  });

  it('teaches covering mouth and nose with a bent elbow and specifies equal division groups', () => {
    const coughing = byId('world-hygiene').cards[1];
    for (const text of [coughing.front, coughing.spoken]) {
      expect(text).toContain('কনুই ভাঁজ');
      expect(text).toContain('মুখ ও নাক ঢাকি');
      expect(text).not.toContain('ঢালি');
    }
    expect(coughing.spokenEn).toContain('bent elbow');
    expect(byId('math-divide').quiz[2].prompt.bn).toContain('সমান দলে');
    expect(byId('math-divide').quiz[2].prompt.en).toContain('equal groups');
  });

  it('grounds the kite-location comprehension answer in both language versions', () => {
    const rhyme = stories.find((story) => story.id === 'rhyme-colors')!;
    expect(rhyme.paragraphs[0].bn).toContain('আকাশ');
    expect(rhyme.paragraphs[0].en).toContain('in the sky');
    expect(rhyme.questions[1].choices[rhyme.questions[1].answer]).toBe('আকাশে / In the sky');
  });

  it('describes all quiz picture clues and emoji-only choices in both languages without collapsing counting objects', () => {
    const questions = [
      ...lessons.flatMap((lesson) => lesson.quiz),
      ...stories.flatMap((story) => story.questions),
    ];
    for (const question of questions) {
      const pictures = [
        question.visual,
        ...question.choices.filter((choice) => /\p{Extended_Pictographic}/u.test(choice)),
      ].filter((value): value is string => !!value);
      for (const picture of pictures)
        for (const language of ['bn', 'en'] as const)
          expect(describeVisual(picture, language), `${question.id}: ${language}`).toBeTruthy();
    }
    expect(describeVisual('🍎 🍎 🍎', 'en')).toBe('Apple, Apple, Apple');
    expect(describeVisual('⭐ ⭐ ⭐ ⭐ ⭐', 'bn')?.split(', ')).toHaveLength(5);
    expect(describeVisual('an ordinary written answer', 'en')).toBeUndefined();
  });
});
