import type { Localized } from '../types';

export interface AnimalSound {
  id: string;
  itemId: string;
  name: Localized;
  file: string;
}

/** Real CC0 recordings; source, author, processing and checksums are in sounds/credits.json. */
export const animalSounds: AnimalSound[] = [
  {
    id: 'cat',
    itemId: 'vocab-animals-cat',
    name: { bn: 'বিড়াল', en: 'Cat' },
    file: 'cat-cc0-v1.mp3',
  },
  { id: 'cow', itemId: 'vocab-animals-cow', name: { bn: 'গরু', en: 'Cow' }, file: 'cow-cc0-v1.mp3' },
  {
    id: 'dog',
    itemId: 'vocab-animals-dog',
    name: { bn: 'কুকুর', en: 'Dog' },
    file: 'dog-cc0-v1.mp3',
  },
  {
    id: 'goat',
    itemId: 'vocab-animals-goat',
    name: { bn: 'ছাগল', en: 'Goat' },
    file: 'goat-cc0-v1.mp3',
  },
  {
    id: 'duck',
    itemId: 'vocab-birds-duck',
    name: { bn: 'হাঁস', en: 'Duck' },
    file: 'duck-cc0-v1.mp3',
  },
  {
    id: 'rooster',
    itemId: 'vocab-birds-rooster',
    name: { bn: 'মোরগ', en: 'Rooster' },
    file: 'rooster-cc0-v1.mp3',
  },
  {
    id: 'hen',
    itemId: 'vocab-birds-chicken',
    name: { bn: 'মুরগি', en: 'Hen' },
    file: 'hen-cc0-v1.mp3',
  },
];

export const animalSoundForItem = (itemId: string) =>
  animalSounds.find((sound) => sound.itemId === itemId);
