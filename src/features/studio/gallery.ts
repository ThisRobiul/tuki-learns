/** Local artwork transactions. A failed/conflicting write never discards open canvas work. */
export const GALLERY_KEY = 'tuki-artwork-v1';
export const ARTWORK_WIDTH = 800;
export const ARTWORK_HEIGHT = 600;
export const MAX_ARTWORK_CHARACTERS = 3_000_000;
export const MAX_GALLERY_ITEMS = 6;
export interface Artwork {
  id: string;
  title: string;
  date: number;
  image: string;
}
export type GalleryStorage = Pick<Storage, 'getItem' | 'setItem'>;
export type GalleryResult =
  | { ok: true; items: Artwork[] }
  | { ok: false; reason: 'unavailable' | 'invalid' | 'conflict' | 'full'; items?: Artwork[] };
const prefix = 'data:image/png;base64,';
// Access localStorage inside guarded methods: its property getter can itself throw.
export const browserGalleryStorage: GalleryStorage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
};

export function validArtwork(value: unknown): value is Artwork {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  if (
    typeof item.id !== 'string' ||
    !/^drawing-[-a-zA-Z0-9_]{1,80}$/.test(item.id) ||
    typeof item.title !== 'string' ||
    item.title.length > 80 ||
    typeof item.date !== 'number' ||
    !Number.isFinite(item.date) ||
    item.date < 0 ||
    item.date > 8.64e15 ||
    typeof item.image !== 'string' ||
    item.image.length >= MAX_ARTWORK_CHARACTERS ||
    !item.image.startsWith(prefix) ||
    item.image.length < prefix.length + 44
  )
    return false;
  try {
    const header = Uint8Array.from(atob(item.image.slice(prefix.length, prefix.length + 44)), (c) =>
      c.charCodeAt(0),
    );
    const signature = [137, 80, 78, 71, 13, 10, 26, 10];
    return (
      signature.every((byte, index) => header[index] === byte) &&
      header[12] === 73 &&
      header[13] === 72 &&
      header[14] === 68 &&
      header[15] === 82 &&
      new DataView(header.buffer).getUint32(16) === ARTWORK_WIDTH &&
      new DataView(header.buffer).getUint32(20) === ARTWORK_HEIGHT
    );
  } catch {
    return false;
  }
}
export function readGallery(storage: GalleryStorage): GalleryResult {
  try {
    const text = storage.getItem(GALLERY_KEY);
    if (text === null) return { ok: true, items: [] };
    if (text.length >= MAX_ARTWORK_CHARACTERS * MAX_GALLERY_ITEMS + 10_000)
      return { ok: false, reason: 'invalid' };
    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch {
      return { ok: false, reason: 'invalid' };
    }
    if (
      !Array.isArray(raw) ||
      raw.length > MAX_GALLERY_ITEMS ||
      !raw.every(validArtwork) ||
      new Set(raw.map((item) => item.id)).size !== raw.length
    )
      return { ok: false, reason: 'invalid' };
    return { ok: true, items: raw };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}
export function sameArtworkVersion(
  a: Artwork | null | undefined,
  b: Artwork | null | undefined,
): boolean {
  if (!a || !b) return a == null && b == null;
  return a.id === b.id && a.date === b.date && a.title === b.title && a.image === b.image;
}
export function saveArtwork(
  storage: GalleryStorage,
  next: Artwork,
  expected: Artwork | null,
): GalleryResult {
  if (!validArtwork(next)) return { ok: false, reason: 'invalid' };
  const current = readGallery(storage);
  if (!current.ok) return current;
  const existing = current.items.find((item) => item.id === next.id);
  if (!existing && current.items.length >= MAX_GALLERY_ITEMS)
    return { ok: false, reason: 'full', items: current.items };
  if (!sameArtworkVersion(existing, expected))
    return { ok: false, reason: 'conflict', items: current.items };
  const items = [next, ...current.items.filter((item) => item.id !== next.id)].slice(
    0,
    MAX_GALLERY_ITEMS,
  );
  try {
    storage.setItem(GALLERY_KEY, JSON.stringify(items));
    return { ok: true, items };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}
export function deleteArtwork(storage: GalleryStorage, expected: Artwork): GalleryResult {
  const current = readGallery(storage);
  if (!current.ok) return current;
  const existing = current.items.find((item) => item.id === expected.id);
  if (!existing) return current;
  if (!sameArtworkVersion(existing, expected))
    return { ok: false, reason: 'conflict', items: current.items };
  const items = current.items.filter((item) => item.id !== expected.id);
  try {
    storage.setItem(GALLERY_KEY, JSON.stringify(items));
    return { ok: true, items };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}
export function newArtworkId(): string {
  const suffix =
    globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.floor(Math.random() * 1e12)}`;
  return `drawing-${suffix}`;
}

/** Web Locks serializes Tuki writers across tabs where supported; version checks still apply. */
export async function galleryTransaction(operation: () => GalleryResult): Promise<GalleryResult> {
  try {
    if (typeof navigator !== 'undefined' && navigator.locks?.request)
      return await navigator.locks.request(GALLERY_KEY, operation);
    return operation();
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}
