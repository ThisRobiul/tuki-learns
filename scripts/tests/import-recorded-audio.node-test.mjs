import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { access, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { matchingKeys, checkedLicense, importRecordings } from '../import-recorded-audio.mjs';

test('an isolated recorded word can match punctuation variants but never a full sentence', () => {
  const row = { text: 'গরু', sourceWord: 'গরু', language: 'bn' };
  const catalogue = [
    { key: 'bn:গরু', text: 'গরু', language: 'bn' },
    { key: 'bn:গরু।', text: 'গরু।', language: 'bn' },
    { key: 'bn:গরু ঘাস খায়।', text: 'গরু ঘাস খায়।', language: 'bn' },
    { key: 'en:Cow', text: 'Cow', language: 'en' },
  ];
  assert.deepEqual(matchingKeys(row, catalogue), ['bn:গরু', 'bn:গরু।']);
});

test('Unicode-equivalent Bengali spellings match while different words are rejected', () => {
  const word = 'বিড়াল';
  const item = { text: word, sourceWord: word.normalize('NFD'), language: 'bn' };
  assert.deepEqual(matchingKeys(item, [{ key: `bn:${word}`, text: word, language: 'bn' }]), [
    `bn:${word}`,
  ]);
  assert.throws(() => matchingKeys({ ...item, sourceWord: 'কুকুর' }, []), /word mismatch/);
});

test('licenses keep CC0 and share-alike identity and reject mismatched or restrictive terms', () => {
  assert.equal(
    checkedLicense('CC0', 'http://creativecommons.org/publicdomain/zero/1.0/deed.en').id,
    'CC0-1.0',
  );
  assert.equal(
    checkedLicense('CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0').id,
    'CC-BY-SA-4.0',
  );
  assert.throws(
    () => checkedLicense('CC BY-SA 4.0', 'https://creativecommons.org/licenses/by/4.0'),
    /disagree/,
  );
  assert.throws(
    () => checkedLicense('CC BY-NC 4.0', 'https://creativecommons.org/licenses/by-nc/4.0'),
    /Unsupported/,
  );
  assert.throws(
    () => checkedLicense('CC0', 'https://untrusted.example/publicdomain/zero/1.0'),
    /disagree/,
  );
});

test('a changed source hash or an unverified source cannot publish overrides or alter an existing manifest', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'tuki-recording-test-'));
  const file = (name) => path.join(directory, name);
  const sha256 = (data) => createHash('sha256').update(data).digest('hex');
  try {
    const original = Buffer.from('a local source fixture');
    const mp3 = Buffer.from('these bytes will never reach audio decoding');
    await writeFile(file('original.wav'), original);
    await writeFile(file('candidate.mp3'), mp3);
    await writeFile(file('vocabulary.ts'), 'fixture vocabulary');
    await writeFile(
      file('catalogue.json'),
      JSON.stringify([{ key: 'bn:গরু', text: 'গরু', language: 'bn' }]),
    );
    const previousManifest = '{"bn:গরু":"existing.mp3"}\n';
    await writeFile(file('manifest.json'), previousManifest);
    const row = {
      itemId: 'vocab-animals-cow',
      categoryId: 'animals',
      text: 'গরু',
      sourceWord: 'গরু',
      language: 'bn',
      sourceTitle: 'Cow recording',
      sourceUrl: 'https://example.org/recording',
      sourceFileUrl: 'https://example.org/cow.wav',
      author: 'Fixture',
      changes: 'Encoded as MP3',
      reviewStatus: 'Source and checksum verified.',
      license: 'CC0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      originalPath: 'original.wav',
      originalSha256: '0'.repeat(64),
      mp3Path: 'candidate.mp3',
      mp3Sha256: sha256(mp3),
    };
    const manifestPath = file('source.json');
    const outputDirectory = file('new-output');
    const options = {
      manifestPaths: [manifestPath],
      cataloguePath: file('catalogue.json'),
      vocabularyPath: file('vocabulary.ts'),
      outputDirectory,
    };
    await writeFile(manifestPath, JSON.stringify({ items: [row] }));
    await assert.rejects(importRecordings(options), /Original SHA-256 mismatch/);
    row.originalSha256 = sha256(original);
    row.reviewStatus = 'Unverified source';
    await writeFile(manifestPath, JSON.stringify({ items: [row] }));
    await assert.rejects(importRecordings(options), /Source verification missing or rejected/);
    await assert.rejects(access(outputDirectory), { code: 'ENOENT' });
    assert.equal(await readFile(file('manifest.json'), 'utf8'), previousManifest);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
