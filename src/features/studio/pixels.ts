/** Bounded scanline flood fill. Mutates only the supplied RGBA buffer. */
export function floodFill(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number,
  fill: [number, number, number, number],
  tolerance = 38,
): number {
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1 ||
    data.length !== width * height * 4
  )
    return 0;
  x = Math.floor(x);
  y = Math.floor(y);
  if (x < 0 || y < 0 || x >= width || y >= height) return 0;
  const first = (y * width + x) * 4;
  const target = [data[first], data[first + 1], data[first + 2], data[first + 3]];
  if (target.every((value, i) => Math.abs(value - fill[i]) <= 1)) return 0;
  const visited = new Uint8Array(width * height);
  const stack: number[] = [y * width + x];
  let changed = 0;
  const matches = (index: number) => {
    if (visited[index]) return false;
    const pixel = index * 4;
    return (
      Math.abs(data[pixel] - target[0]) <= tolerance &&
      Math.abs(data[pixel + 1] - target[1]) <= tolerance &&
      Math.abs(data[pixel + 2] - target[2]) <= tolerance &&
      Math.abs(data[pixel + 3] - target[3]) <= tolerance
    );
  };
  while (stack.length) {
    const at = stack.pop()!;
    if (!matches(at)) continue;
    const row = Math.floor(at / width);
    let left = at % width;
    while (left > 0 && matches(row * width + left - 1)) left--;
    let above = false;
    let below = false;
    for (let column = left; column < width && matches(row * width + column); column++) {
      const index = row * width + column;
      visited[index] = 1;
      const pixel = index * 4;
      data[pixel] = fill[0];
      data[pixel + 1] = fill[1];
      data[pixel + 2] = fill[2];
      data[pixel + 3] = fill[3];
      changed++;
      const matchAbove = row > 0 && matches(index - width);
      if (matchAbove && !above) stack.push(index - width);
      above = matchAbove;
      const matchBelow = row < height - 1 && matches(index + width);
      if (matchBelow && !below) stack.push(index + width);
      below = matchBelow;
    }
  }
  return changed;
}
export function hexToRgba(hex: string): [number, number, number, number] {
  const value = /^#[0-9a-f]{6}$/i.test(hex) ? hex.substring(1) : '000000';
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
    255,
  ];
}
/** Vector history is independent from rendering and keeps reset/undo/redo deterministic. */
export function appendHistory<T>(
  history: T[],
  cursor: number,
  value: T,
  limit = 40,
): { history: T[]; cursor: number } {
  const next = [...history.slice(0, cursor + 1), value].slice(-limit);
  return { history: next, cursor: next.length - 1 };
}

export interface RasterSnapshot {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}
export function samePixels(
  a: RasterSnapshot | null | undefined,
  b: RasterSnapshot | null | undefined,
): boolean {
  if (!a || !b) return a == null && b == null;
  if (a.width !== b.width || a.height !== b.height || a.data.length !== b.data.length) return false;
  for (let i = 0; i < a.data.length; i++) if (a.data[i] !== b.data[i]) return false;
  return true;
}
export function hasInk(image: RasterSnapshot): boolean {
  for (let i = 3; i < image.data.length; i += 4) if (image.data[i] > 0) return true;
  return false;
}
/** No-op erasing/tapping must not consume history or destroy the redo branch. */
export function commitRasterHistory<T extends RasterSnapshot>(
  history: T[],
  cursor: number,
  snapshot: T,
  limit = 12,
) {
  if (samePixels(history[cursor], snapshot))
    return { history, cursor, changed: false, hasWork: hasInk(snapshot) };
  return {
    ...appendHistory(history, cursor, snapshot, limit),
    changed: true,
    hasWork: hasInk(snapshot),
  };
}
