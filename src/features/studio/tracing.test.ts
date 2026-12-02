import { describe, expect, it } from 'vitest';
import { getGuide, guides, pointerPoint, resample, validateStroke } from './tracing';
import { appendHistory, floodFill, hexToRgba } from './pixels';

describe('stroke geometry', () => {
  it('provides complete uppercase English and English digit guides', () => {
    expect(guides).toHaveLength(36);
    expect(getGuide('A')?.strokes).toHaveLength(3);
  });
  it('accepts every authored path drawn in order', () => {
    for (const guide of guides)
      for (const stroke of guide.strokes)
        expect(validateStroke(resample(stroke), stroke).passed, guide.label).toBe(true);
  });
  it('rejects an incomplete stroke without awarding success', () => {
    const line = getGuide('L')!.strokes[0];
    expect(
      validateStroke(
        [
          { x: 105, y: 66 },
          { x: 105, y: 96 },
        ],
        line,
      ).passed,
    ).toBe(false);
  });
  it('rejects a stroke drawn in the opposite direction', () => {
    const stroke = getGuide('A')!.strokes[0];
    expect(validateStroke([...stroke].reverse(), stroke).reason).toBe('start');
  });
  it('rejects reversed closed letters too', () => {
    const stroke = getGuide('O')!.strokes[0];
    expect(validateStroke([...stroke].reverse(), stroke).passed).toBe(false);
  });
  it('rejects a shortcut between endpoints of a curved shape', () => {
    const stroke = getGuide('C')!.strokes[0];
    expect(validateStroke([stroke[0], stroke[stroke.length - 1]], stroke).passed).toBe(false);
  });
  it('is tolerant of a child’s small position error', () => {
    const stroke = getGuide('L')!.strokes[0];
    expect(
      validateStroke(
        stroke.map((p) => ({ x: p.x + 7, y: p.y - 4 })),
        stroke,
      ).passed,
    ).toBe(true);
  });
  it('normalizes touch coordinates independently of screen size', () => {
    expect(pointerPoint(190, 190, { left: 30, top: 30, width: 320, height: 320 })).toEqual({
      x: 160,
      y: 160,
    });
    expect(pointerPoint(110, 110, { left: 30, top: 30, width: 160, height: 160 })).toEqual({
      x: 160,
      y: 160,
    });
  });
  it('clamps coordinates outside the board', () => {
    expect(pointerPoint(-100, 600, { left: 0, top: 0, width: 320, height: 320 })).toEqual({
      x: 0,
      y: 320,
    });
  });
});
describe('drawing operations', () => {
  it('fills the enclosed region without crossing a boundary', () => {
    const data = new Uint8ClampedArray(5 * 5 * 4).fill(255);
    for (let y = 0; y < 5; y++) {
      const i = (y * 5 + 2) * 4;
      data[i] = 0;
      data[i + 1] = 0;
      data[i + 2] = 0;
    }
    expect(floodFill(data, 5, 5, 0, 0, [255, 0, 0, 255])).toBe(10);
    expect(Array.from(data.slice((2 * 5 + 4) * 4, (2 * 5 + 4) * 4 + 4))).toEqual([
      255, 255, 255, 255,
    ]);
  });
  it('terminates without edits when the target already has the fill', () => {
    const data = new Uint8ClampedArray([255, 0, 0, 255]);
    expect(floodFill(data, 1, 1, 0, 0, [255, 0, 0, 255])).toBe(0);
  });
  it('ignores invalid buffer dimensions and out-of-bounds input', () => {
    expect(floodFill(new Uint8ClampedArray(4), 2, 2, 0, 0, [0, 0, 0, 255])).toBe(0);
    expect(floodFill(new Uint8ClampedArray(4), 1, 1, -1, 0, [0, 0, 0, 255])).toBe(0);
  });
  it('replaces the redo branch on a new drawing operation', () => {
    expect(appendHistory(['a', 'b', 'c'], 0, 'd')).toEqual({ history: ['a', 'd'], cursor: 1 });
  });
  it('caps snapshot memory while retaining the newest action', () => {
    expect(appendHistory(['a', 'b', 'c'], 2, 'd', 3)).toEqual({
      history: ['b', 'c', 'd'],
      cursor: 2,
    });
  });
  it('converts palette colors safely', () => {
    expect(hexToRgba('#34a7ee')).toEqual([52, 167, 238, 255]);
    expect(hexToRgba('invalid')).toEqual([0, 0, 0, 255]);
  });
});
