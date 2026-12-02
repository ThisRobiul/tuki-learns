import type { AudioStatus } from '../../core/audio';
/** Only a matching successful playback event opens an unassisted listening attempt. */
export function playbackMatchesQuestion(
  status: AudioStatus,
  phrase: string,
  requested: boolean,
): boolean {
  const normalize = (value: string) => value.normalize('NFC').replace(/\s+/g, ' ').trim();
  return (
    requested &&
    (status.kind === 'speaking' || status.kind === 'fallback') &&
    normalize(status.text) === normalize(phrase)
  );
}
