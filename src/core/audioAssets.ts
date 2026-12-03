/** An immutable bundle stores complete MP3 byte ranges, never joined speech waveforms. */
export interface PackedAudioAsset {
  file: string;
  offset: number;
  length: number;
}
export type AudioAsset = string | PackedAudioAsset;
const MAX_PACK_BYTES = 8 * 1024 * 1024;
const packCache = new Map<string, Promise<ArrayBuffer>>();

export function isAudioAsset(value: unknown): value is AudioAsset {
  if (typeof value === 'string') return /^[a-zA-Z0-9_-]+\.mp3$/.test(value);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const entry = value as Partial<PackedAudioAsset>;
  return (
    typeof entry.file === 'string' &&
    /^pack-[a-f0-9]{18}\.bin$/.test(entry.file) &&
    Number.isSafeInteger(entry.offset) &&
    Number.isSafeInteger(entry.length) &&
    entry.offset! >= 0 &&
    entry.length! > 0 &&
    entry.offset! + entry.length! <= MAX_PACK_BYTES
  );
}

export function parseAudioManifest(value: unknown): Record<string, AudioAsset> {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('Invalid audio catalogue');
  return Object.fromEntries(
    Object.entries(value).filter(([key, asset]) => /^(bn|en):/.test(key) && isAudioAsset(asset)),
  );
}

export async function resolveAudioSource(
  asset: AudioAsset,
): Promise<{ url: string; release: () => void }> {
  if (!isAudioAsset(asset)) throw new Error('Invalid audio asset');
  if (typeof asset === 'string')
    return { url: `${import.meta.env.BASE_URL}audio/${asset}`, release: () => {} };
  let pending = packCache.get(asset.file);
  if (!pending) {
    pending = fetch(`${import.meta.env.BASE_URL}audio/${asset.file}`).then(async (response) => {
      if (!response.ok) throw new Error('Audio bundle unavailable');
      const bytes = await response.arrayBuffer();
      if (bytes.byteLength > MAX_PACK_BYTES) throw new Error('Audio bundle is too large');
      return bytes;
    });
    packCache.set(asset.file, pending);
    while (packCache.size > 3) packCache.delete(packCache.keys().next().value!);
    void pending.catch(() => {
      if (packCache.get(asset.file) === pending) packCache.delete(asset.file);
    });
  }
  const bytes = await pending;
  if (asset.offset + asset.length > bytes.byteLength) throw new Error('Truncated audio bundle');
  const url = URL.createObjectURL(
    new Blob([bytes.slice(asset.offset, asset.offset + asset.length)], { type: 'audio/mpeg' }),
  );
  let released = false;
  return {
    url,
    release: () => {
      if (!released) {
        URL.revokeObjectURL(url);
        released = true;
      }
    },
  };
}
