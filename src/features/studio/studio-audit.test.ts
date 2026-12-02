import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  readGallery,
  saveArtwork,
  deleteArtwork,
  validArtwork,
  newArtworkId,
  GALLERY_KEY,
  type Artwork,
  type GalleryStorage,
} from './gallery';
import { ArtworkLoadIntent, StrokeSession } from './interaction';
import {
  appendInkPoint,
  emptyWriting,
  writingReducer,
  tabDestination,
  type InkStroke,
} from './writingState';
import { commitRasterHistory, hasInk, samePixels, type RasterSnapshot } from './pixels';
import { getGuide, pointsToPath, resample, validateStroke } from './tracing';

const png = `data:image/png;base64,${readFileSync(new URL('./fixtures/valid-artwork.png', import.meta.url)).toString('base64')}`;
const art = (id: string, date = 100, title = 'A real saved picture'): Artwork => ({
  id: `drawing-${id}`,
  title,
  date,
  image: png,
});
function storage(initial: Artwork[] = []) {
  let text = JSON.stringify(initial);
  const adapter: GalleryStorage = {
    getItem: () => text,
    setItem: (key, value) => {
      expect(key).toBe(GALLERY_KEY);
      text = value;
    },
  };
  return { adapter, text: () => text };
}
function raster(alpha: number): RasterSnapshot {
  return { width: 1, height: 1, data: new Uint8ClampedArray([60, 110, 170, alpha]) };
}
const stroke: InkStroke = {
  points: [
    { x: 100, y: 100 },
    { x: 100, y: 200 },
  ],
  color: '#536bc5',
  width: 9,
  eraser: false,
  guided: true,
};

describe('artwork persistence regressions', () => {
  it('merges a save with a picture another tab added after this tab opened', () => {
    const old = art('100');
    const anotherTab = art('200');
    const store = storage([anotherTab, old]);
    const result = saveArtwork(store.adapter, art('300'), null);
    expect(result.ok && result.items.map((item) => item.id)).toEqual([
      'drawing-300',
      'drawing-200',
      'drawing-100',
    ]);
  });
  it('refuses to overwrite a newer same-ID picture and leaves storage unchanged', () => {
    const base = art('100', 100);
    const newer = art('100', 200, 'Edited in the other tab');
    const store = storage([newer]);
    const before = store.text();
    expect(saveArtwork(store.adapter, art('100', 300, 'My older open canvas'), base)).toMatchObject(
      { ok: false, reason: 'conflict' },
    );
    expect(store.text()).toBe(before);
  });
  it('does not resurrect a picture deleted elsewhere without explicit save-as-new', () => {
    const store = storage();
    expect(saveArtwork(store.adapter, art('100', 300), art('100', 100))).toMatchObject({
      ok: false,
      reason: 'conflict',
    });
    expect(saveArtwork(store.adapter, art('new-copy', 300), null).ok).toBe(true);
  });
  it('deletes only the explicitly confirmed saved item and preserves another tab’s new item', () => {
    const expected = art('100');
    const another = art('200');
    const store = storage([another, expected]);
    const result = deleteArtwork(store.adapter, expected);
    expect(result).toEqual({ ok: true, items: [another] });
  });
  it('requires fresh confirmation if the saved item changed before deletion', () => {
    const store = storage([art('100', 200, 'New version')]);
    const before = store.text();
    expect(deleteArtwork(store.adapter, art('100', 100))).toMatchObject({
      ok: false,
      reason: 'conflict',
    });
    expect(store.text()).toBe(before);
  });
  it('never silently evicts an existing picture when the six-picture gallery is full', () => {
    const store = storage(Array.from({ length: 6 }, (_, index) => art(String(index))));
    const before = store.text();
    expect(saveArtwork(store.adapter, art('seventh'), null)).toMatchObject({
      ok: false,
      reason: 'full',
    });
    expect(store.text()).toBe(before);
  });
  it('preserves stored pictures when quota rejects a save', () => {
    const existing = art('100');
    const store = storage([existing]);
    const before = store.text();
    const denied: GalleryStorage = {
      getItem: store.adapter.getItem,
      setItem: () => {
        throw new DOMException('Full', 'QuotaExceededError');
      },
    };
    expect(saveArtwork(denied, art('200'), null)).toEqual({ ok: false, reason: 'unavailable' });
    expect(store.text()).toBe(before);
  });
  it('does not replace an unreadable gallery with a new single-picture list', () => {
    let writes = 0;
    const corrupt: GalleryStorage = {
      getItem: () => '{broken',
      setItem: () => {
        writes++;
      },
    };
    expect(saveArtwork(corrupt, art('100'), null)).toEqual({ ok: false, reason: 'invalid' });
    expect(writes).toBe(0);
  });
  it('handles blocked storage access without throwing from studio initialization', () => {
    expect(
      readGallery({
        getItem: () => {
          throw new Error('Storage blocked');
        },
        setItem: () => undefined,
      }),
    ).toEqual({ ok: false, reason: 'unavailable' });
  });
  it('validates actual PNG header/dimensions, finite dates and unique stored identifiers', () => {
    expect(validArtwork(art('100'))).toBe(true);
    expect(validArtwork({ ...art('100'), image: 'data:image/png;base64,not-a-png' })).toBe(false);
    const altered = Buffer.from(png.split(',')[1], 'base64');
    altered.writeUInt32BE(99999, 16);
    expect(
      validArtwork({ ...art('100'), image: `data:image/png;base64,${altered.toString('base64')}` }),
    ).toBe(false);
    expect(validArtwork({ ...art('100'), date: 9e20 })).toBe(false);
    expect(readGallery(storage([art('100'), art('100')]).adapter)).toMatchObject({
      ok: false,
      reason: 'invalid',
    });
  });
  it('creates different repository-safe IDs even for immediate successive new pages', () => {
    const ids = Array.from({ length: 50 }, newArtworkId);
    expect(new Set(ids).size).toBe(50);
    expect(ids.every((id) => /^[-a-zA-Z0-9_]{1,100}$/.test(id))).toBe(true);
  });
});

describe('pointer and asynchronous-load regressions', () => {
  it('an old image decode cannot overwrite drawing started after closing its gallery', () => {
    const intent = new ArtworkLoadIntent();
    const oldRequest = intent.begin();
    let canvas = 'old canvas';
    intent.cancel();
    canvas = 'new unsaved brush strokes';
    if (intent.finish(oldRequest)) canvas = 'decoded gallery image';
    expect(canvas).toBe('new unsaved brush strokes');
  });
  it('out-of-order image decodes only accept the newest explicitly requested image', () => {
    const intent = new ArtworkLoadIntent();
    const first = intent.begin();
    const second = intent.begin();
    expect(intent.finish(first)).toBe(false);
    expect(intent.finish(second)).toBe(true);
    expect(intent.finish(second)).toBe(false);
  });
  it('a secondary finger/right click cannot take over a stroke or mutate its tool settings', () => {
    const session = new StrokeSession<{ tool: string; color: string }>();
    expect(
      session.begin({ pointerId: 1, button: 2, isPrimary: true }, { tool: 'brush', color: 'blue' }),
    ).toBe(false);
    expect(
      session.begin({ pointerId: 1, button: 0, isPrimary: true }, { tool: 'brush', color: 'blue' }),
    ).toBe(true);
    expect(
      session.begin(
        { pointerId: 2, button: 0, isPrimary: false },
        { tool: 'eraser', color: 'red' },
      ),
    ).toBe(false);
    expect(session.end(2)).toBeNull();
    expect(session.get()?.settings).toEqual({ tool: 'brush', color: 'blue' });
  });
  it('clear/lost-capture cancellation prevents an old pointer-up from resurrecting a stroke', () => {
    const session = new StrokeSession<string>();
    session.begin({ pointerId: 7, button: 0, isPrimary: true }, 'old ink');
    session.end();
    expect(session.end(7)).toBeNull();
    expect(session.begin({ pointerId: 8, button: 0, isPrimary: true }, 'new ink')).toBe(true);
  });
});

describe('writing/history regressions', () => {
  it('clearing a completed guide permits a real new attempt on the same character', () => {
    let history = writingReducer(emptyWriting(), { type: 'append', stroke });
    history = writingReducer(history, { type: 'recorded' });
    expect(history.saved).toBe(true);
    history = writingReducer(history, { type: 'clear' });
    history = writingReducer(history, { type: 'append', stroke });
    expect(history.saved).toBe(false);
    expect(history.ink).toHaveLength(1);
  });
  it('undoing a recorded free-writing result makes the changed practice recordable again', () => {
    let history = writingReducer(emptyWriting(), { type: 'append', stroke });
    history = writingReducer(history, { type: 'append', stroke });
    history = writingReducer(history, { type: 'recorded' });
    history = writingReducer(history, { type: 'undo' });
    expect(history.saved).toBe(false);
    history = writingReducer(history, { type: 'append', stroke });
    expect(history.redo).toHaveLength(0);
  });
  it('eraser-only input on a blank page does not count as written practice', () => {
    const empty = emptyWriting();
    expect(writingReducer(empty, { type: 'append', stroke: { ...stroke, eraser: true } })).toBe(
      empty,
    );
  });
  it('a no-op erase preserves both the current raster and an existing redo branch', () => {
    const blank = raster(0);
    const ink = raster(255);
    const history = [blank, ink];
    const next = commitRasterHistory(history, 0, raster(0));
    expect(next.changed).toBe(false);
    expect(next.history).toBe(history);
    expect(next.cursor).toBe(0);
    expect(next.hasWork).toBe(false);
  });
  it('bounded history retains artwork at cursor zero and a saved snapshot is identifiable after Undo', () => {
    const first = raster(50);
    const saved = raster(100);
    const last = raster(150);
    const next = commitRasterHistory([raster(0), first, saved], 2, last, 3);
    expect(hasInk(next.history[0])).toBe(true);
    expect(samePixels(next.history[1], saved)).toBe(true);
    expect(samePixels(next.history[2], saved)).toBe(false);
  });
  it('long scribbles keep their beginning and newest endpoint without unbounded point arrays', () => {
    let points = [{ x: 0, y: 0 }];
    for (let i = 1; i < 10_000; i++)
      points = appendInkPoint(points, { x: i % 320, y: (i * 17) % 320 }, 128);
    expect(points.length).toBeLessThanOrEqual(128);
    expect(points[0]).toEqual({ x: 0, y: 0 });
    expect(points.at(-1)).toEqual({ x: 9999 % 320, y: (9999 * 17) % 320 });
  });
  it('supports keyboard tab selection with wraparound and Home/End', () => {
    expect(tabDestination('ArrowLeft', 0, 6)).toBe(5);
    expect(tabDestination('ArrowRight', 5, 6)).toBe(0);
    expect(tabDestination('Home', 4, 6)).toBe(0);
    expect(tabDestination('End', 2, 6)).toBe(5);
    expect(tabDestination('Tab', 2, 6)).toBeNull();
  });
});

describe('handwriting geometry audit regressions', () => {
  it('K branches from its stem rather than from the middle of its upper arm', () => {
    const k = getGuide('K')!;
    expect(k.strokes[2][0]).toEqual({ x: 98, y: 162 });
    expect(k.strokes[1].at(-1)).toEqual(k.strokes[2][0]);
  });
  it('repeated complete loops do not pass as one traversal of O', () => {
    const o = getGuide('O')!.strokes[0];
    expect(validateStroke([...o, ...o.slice(1), ...o.slice(1)], o).passed).toBe(false);
  });
  it('uniform sampling produces the same geometry despite densely clustered input events', () => {
    const sparse = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
    ];
    const dense = [
      ...Array.from({ length: 101 }, (_, i) => ({ x: i / 100, y: 0 })),
      { x: 100, y: 0 },
    ];
    const actual = resample(dense, 5);
    const expected = resample(sparse, 5);
    expect(actual).toHaveLength(expected.length);
    actual.forEach((point, index) => {
      expect(point.x).toBeCloseTo(expected[index].x, 10);
      expect(point.y).toBeCloseTo(expected[index].y, 10);
    });
  });
  it('bounds the sample count even for a very long path', () => {
    const sampled = resample(
      [
        { x: 0, y: 0 },
        { x: 1_000_000, y: 0 },
      ],
      4,
      512,
    );
    expect(sampled).toHaveLength(512);
    expect(sampled.at(-1)).toEqual({ x: 1_000_000, y: 0 });
  });
  it('rejects invalid geometry without false success or infinite resampling', () => {
    const target = getGuide('A')!.strokes[0];
    expect(
      validateStroke(
        [
          { x: NaN, y: 0 },
          { x: 160, y: 66 },
        ],
        target,
      ).passed,
    ).toBe(false);
    expect(resample(target, 0)).toEqual([]);
    expect(
      resample([
        { x: 0, y: 0 },
        { x: Infinity, y: 0 },
      ]),
    ).toEqual([]);
  });
  it('retains a stationary pen tap as a visible round-cap dot path', () => {
    expect(pointsToPath([{ x: 30, y: 40 }])).toBe('M30.0,40.0L30.0,40.0');
  });
});
