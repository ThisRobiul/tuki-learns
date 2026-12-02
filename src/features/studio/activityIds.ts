/** ASCII identifiers survive the progress repository's defensive import validator. */
export function writingPracticeId(group: string, letter: string): string {
  const codepoints = Array.from(letter.normalize('NFC'))
    .map((character) => character.codePointAt(0)!.toString(16))
    .join('-');
  return `practice-${group}-${codepoints || 'free'}`;
}
