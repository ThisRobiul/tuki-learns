import { describe, expect, it } from 'vitest';
import {
  getVocabularyItems,
  vocabularyAudioPhrases,
  vocabularyCategories,
  vocabularyItems,
} from './vocabulary';

const normalize = (value: string) => value.normalize('NFC').replace(/\s+/g, ' ').trim();
const counts: Record<string, number> = {
  animals: 20,
  birds: 16,
  aquatic: 12,
  insects: 10,
  body: 24,
  fruits: 12,
  vegetables: 12,
  plants: 10,
  vehicles: 12,
  objects: 16,
  family: 10,
  professions: 10,
};

describe('bilingual vocabulary catalogue', () => {
  it('retains the complete curated category inventory and stable item IDs', () => {
    expect(vocabularyCategories.map((entry) => entry.id)).toEqual(Object.keys(counts));
    expect(vocabularyItems).toHaveLength(164);
    expect(new Set(vocabularyItems.map((entry) => entry.id)).size).toBe(vocabularyItems.length);
    for (const [categoryId, count] of Object.entries(counts)) {
      expect(getVocabularyItems(categoryId), categoryId).toHaveLength(count);
      expect(
        getVocabularyItems(categoryId).every((entry) =>
          entry.id.startsWith(`vocab-${categoryId}-`),
        ),
      ).toBe(true);
    }
    expect(vocabularyItems.every((entry) => /^[a-z0-9-]+$/.test(entry.id))).toBe(true);
    expect(vocabularyItems.some((entry) => entry.id === 'vocab-animals-cow')).toBe(true);
    expect(vocabularyItems.some((entry) => entry.id === 'vocab-body-tooth')).toBe(true);
  });

  it('supplies a clear name and short fact in both languages for every item', () => {
    for (const entry of vocabularyItems) {
      expect(counts[entry.categoryId], entry.id).toBeDefined();
      expect([1, 2, 3], entry.id).toContain(entry.level);
      expect(entry.emoji.trim(), entry.id).not.toBe('');
      for (const language of ['bn', 'en'] as const) {
        expect(entry.name[language].trim().length, `${entry.id} ${language} name`).toBeGreaterThan(
          0,
        );
        expect(
          entry.fact[language].trim().split(/\s+/).length,
          `${entry.id} ${language} fact`,
        ).toBeGreaterThanOrEqual(3);
        expect(entry.fact[language].length, `${entry.id} ${language} length`).toBeLessThan(150);
        expect(entry.name[language]).not.toBe(entry.fact[language]);
      }
      expect(/[\u0980-\u09FF]/.test(entry.name.bn), entry.id).toBe(true);
      expect(/[\u0980-\u09FF]/.test(entry.fact.en), entry.id).toBe(false);
      expect(/[A-Za-z]/.test(entry.name.bn), entry.id).toBe(false);
    }
  });

  it('avoids duplicate names within a category, supporting unambiguous matching rounds', () => {
    for (const category of vocabularyCategories) {
      expect(/^#[0-9a-f]{6}$/i.test(category.color), category.id).toBe(true);
      for (const language of ['bn', 'en'] as const) {
        expect(category.title[language].trim().length).toBeGreaterThan(0);
        expect(category.description[language].trim().length).toBeGreaterThan(0);
        const names = getVocabularyItems(category.id).map((entry) =>
          normalize(entry.name[language]).toLocaleLowerCase(),
        );
        expect(new Set(names).size, `${category.id} ${language}`).toBe(names.length);
      }
    }
  });

  it('provides each required external body target exactly once', () => {
    const targets = [
      'head',
      'hair',
      'eye',
      'ear',
      'nose',
      'mouth',
      'teeth',
      'tongue',
      'neck',
      'shoulder',
      'arm',
      'elbow',
      'wrist',
      'hand',
      'finger',
      'chest',
      'belly',
      'back',
      'waist',
      'leg',
      'knee',
      'ankle',
      'foot',
      'toe',
    ];
    expect(getVocabularyItems('body').map((entry) => entry.bodyTarget)).toEqual(targets);
    expect(
      vocabularyItems
        .filter((entry) => entry.categoryId !== 'body')
        .some((entry) => entry.bodyTarget),
    ).toBe(false);
    expect(getVocabularyItems('body').find((entry) => entry.bodyTarget === 'arm')?.name.bn).toBe(
      'বাহু',
    );
    expect(getVocabularyItems('body').find((entry) => entry.bodyTarget === 'hand')?.name.bn).toBe(
      'হাত',
    );
    expect(getVocabularyItems('body').find((entry) => entry.bodyTarget === 'foot')?.name.bn).toBe(
      'পায়ের পাতা',
    );
  });

  it('exports every exact spoken name and fact without duplicate language/text pairs', () => {
    const phrases = vocabularyAudioPhrases();
    const keys = phrases.map(({ language, text }) => `${language}:${text}`);
    const keySet = new Set(keys);
    expect(keySet.size).toBe(keys.length);
    expect(phrases).toEqual(vocabularyAudioPhrases());
    for (const entry of vocabularyItems) {
      for (const language of ['bn', 'en'] as const) {
        expect(keySet.has(`${language}:${normalize(entry.name[language])}`), entry.id).toBe(true);
        expect(keySet.has(`${language}:${normalize(entry.fact[language])}`), entry.id).toBe(true);
      }
    }
    expect(phrases.every(({ text }) => text === normalize(text))).toBe(true);
  });

  it('keeps mammal and fish concepts separate and does not label all small animals insects', () => {
    const dolphin = vocabularyItems.find((entry) => entry.id === 'vocab-aquatic-dolphin')!;
    expect(dolphin.fact.en).toContain('mammal, not a fish');
    expect(
      vocabularyItems.find((entry) => entry.id === 'vocab-aquatic-octopus')?.fact.en,
    ).toContain('eight arms');
    expect(
      getVocabularyItems('insects').some((entry) => /spider|scorpion|worm/i.test(entry.name.en)),
    ).toBe(false);
  });

  it('returns an independent collection and an empty result for an unknown category', () => {
    expect(getVocabularyItems('missing')).toEqual([]);
    const all = getVocabularyItems();
    expect(all).toEqual(vocabularyItems);
    all.pop();
    expect(vocabularyItems).toHaveLength(164);
  });
});
