import { afterEach, describe, expect, it, vi } from 'vitest';
import { isAudioAsset, parseAudioManifest } from './audioAssets';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});
const file = 'pack-0123456789abcdef01.bin';

describe('immutable narration bundles', () => {
  it('accepts legacy clips and valid packed ranges while rejecting unsafe paths and ranges', () => {
    expect(isAudioAsset('example.mp3')).toBe(true);
    expect(isAudioAsset({ file, offset: 0, length: 12 })).toBe(true);
    for (const invalid of [
      '../voice.mp3',
      'https://other.test/voice.mp3',
      { file: '../x.bin', offset: 0, length: 12 },
      { file, offset: -1, length: 12 },
      { file, offset: 0.5, length: 12 },
      { file, offset: 0, length: 0 },
      { file, offset: 8 * 1024 * 1024, length: 1 },
    ])
      expect(isAudioAsset(invalid)).toBe(false);
    expect(
      parseAudioManifest({
        'bn:চোখ': { file, offset: 0, length: 12 },
        'en:Eye': 'eye.mp3',
        'bn:bad': '../bad.mp3',
        'xx:invalid': 'other.mp3',
      }),
    ).toEqual({ 'bn:চোখ': { file, offset: 0, length: 12 }, 'en:Eye': 'eye.mp3' });
  });
  it('extracts the exact original bytes for neighboring clips, reuses the download and releases blob URLs once', async () => {
    const bytes = Uint8Array.from([11, 12, 21, 22, 23, 31]);
    const fetch = vi.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => bytes.buffer });
    vi.stubGlobal('fetch', fetch);
    const blobs: Blob[] = [];
    vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
      blobs.push(blob as Blob);
      return `blob:test-${blobs.length}`;
    });
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const { resolveAudioSource } = await import('./audioAssets');
    const first = await resolveAudioSource({ file, offset: 0, length: 2 });
    const second = await resolveAudioSource({ file, offset: 2, length: 3 });
    expect(Array.from(new Uint8Array(await blobs[0].arrayBuffer()))).toEqual([11, 12]);
    expect(Array.from(new Uint8Array(await blobs[1].arrayBuffer()))).toEqual([21, 22, 23]);
    expect(fetch).toHaveBeenCalledOnce();
    first.release();
    first.release();
    second.release();
    expect(revoke).toHaveBeenCalledTimes(2);
  });
  it('retries failed downloads and refuses a truncated bundle instead of playing another word', async () => {
    const fetch = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue({ ok: true, arrayBuffer: async () => new Uint8Array([1, 2]).buffer });
    vi.stubGlobal('fetch', fetch);
    const create = vi.spyOn(URL, 'createObjectURL');
    const { resolveAudioSource } = await import('./audioAssets');
    await expect(resolveAudioSource({ file, offset: 0, length: 2 })).rejects.toThrow('offline');
    await expect(resolveAudioSource({ file, offset: 1, length: 2 })).rejects.toThrow('Truncated');
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(create).not.toHaveBeenCalled();
  });
  it('continues to resolve old MP3 manifests without fetching a bundle', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const { resolveAudioSource } = await import('./audioAssets');
    expect((await resolveAudioSource('old-voice.mp3')).url).toMatch(/audio\/old-voice\.mp3$/);
    expect(fetch).not.toHaveBeenCalled();
  });
});
