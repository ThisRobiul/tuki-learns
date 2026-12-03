import { writeFile } from 'node:fs/promises';
import { getAudioCatalogue } from './audio-catalogue.mjs';

const destination = process.argv[2];
if (!destination)
  throw new Error('Usage: node scripts/export-audio-catalogue.mjs /absolute/output.json');
const entries = getAudioCatalogue();
await writeFile(destination, `${JSON.stringify(entries, null, 2)}\n`);
console.log(
  JSON.stringify({
    phrases: entries.length,
    bn: entries.filter((entry) => entry.language === 'bn').length,
    en: entries.filter((entry) => entry.language === 'en').length,
    output: destination,
  }),
);
