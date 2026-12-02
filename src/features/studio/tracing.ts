/** Geometry is measured in a normalized 320×320 writing space, never CSS pixels. */
export interface Point {
  x: number;
  y: number;
}
export interface Guide {
  id: string;
  label: string;
  strokes: Point[][];
}
const pt = (x: number, y: number): Point => ({ x, y });
const line = (...coordinates: number[]): Point[] => {
  const result: Point[] = [];
  for (let i = 0; i < coordinates.length; i += 2)
    result.push(pt(coordinates[i], coordinates[i + 1]));
  return result;
};
const arc = (cx: number, cy: number, rx: number, ry: number, start: number, end: number): Point[] =>
  Array.from({ length: 29 }, (_, i) => {
    const angle = ((start + ((end - start) * i) / 28) * Math.PI) / 180;
    return pt(cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry);
  });
const join = (...parts: Point[][]) => parts.flat();
const top = 66;
const bottom = 254;
const definitions: Record<string, Point[][]> = {
  A: [line(160, top, 83, bottom), line(160, top, 237, bottom), line(115, 177, 205, 177)],
  B: [
    line(98, top, 98, bottom),
    join(line(98, top, 157, top), arc(157, 111, 64, 45, -90, 90), line(157, 156, 98, 156)),
    join(line(98, 156, 159, 156), arc(159, 205, 72, 49, -90, 90), line(159, bottom, 98, bottom)),
  ],
  C: [arc(163, 160, 82, 94, -40, -320)],
  D: [
    line(96, top, 96, bottom),
    join(line(96, top, 139, top), arc(139, 160, 95, 94, -90, 90), line(139, bottom, 96, bottom)),
  ],
  E: [
    line(101, top, 101, bottom),
    line(101, top, 223, top),
    line(101, 157, 201, 157),
    line(101, bottom, 223, bottom),
  ],
  F: [line(101, top, 101, bottom), line(101, top, 223, top), line(101, 157, 201, 157)],
  G: [join(arc(163, 160, 82, 94, -40, -320), line(226, 220, 226, 163, 170, 163))],
  H: [line(91, top, 91, bottom), line(229, top, 229, bottom), line(91, 160, 229, 160)],
  I: [line(103, top, 217, top), line(160, top, 160, bottom), line(103, bottom, 217, bottom)],
  J: [line(116, top, 226, top), join(line(203, top, 203, 200), arc(148, 200, 55, 54, 0, 180))],
  K: [line(98, top, 98, bottom), line(223, top, 98, 162), line(98, 162, 229, bottom)],
  L: [line(105, top, 105, bottom, 224, bottom)],
  M: [line(76, bottom, 76, top, 160, 194, 244, top, 244, bottom)],
  N: [line(92, bottom, 92, top, 228, bottom, 228, top)],
  O: [arc(160, 160, 79, 94, -90, -450)],
  P: [
    line(98, top, 98, bottom),
    join(line(98, top, 161, top), arc(161, 113, 66, 47, -90, 90), line(161, 160, 98, 160)),
  ],
  Q: [arc(160, 155, 79, 89, -90, -450), line(179, 207, 235, 263)],
  R: [
    line(98, top, 98, bottom),
    join(line(98, top, 161, top), arc(161, 113, 66, 47, -90, 90), line(161, 160, 98, 160)),
    line(160, 160, 232, bottom),
  ],
  S: [join(arc(158, 111, 70, 46, -27, -255), arc(162, 207, 74, 48, -95, 150))],
  T: [line(73, top, 247, top), line(160, top, 160, bottom)],
  U: [join(line(87, top, 87, 184), arc(160, 184, 73, 70, 180, 0), line(233, 184, 233, top))],
  V: [line(82, top, 160, bottom, 238, top)],
  W: [line(55, top, 105, bottom, 160, 135, 215, bottom, 265, top)],
  X: [line(85, top, 235, bottom), line(235, top, 85, bottom)],
  Y: [line(82, top, 160, 161), line(238, top, 160, 161, 160, bottom)],
  Z: [line(83, top, 237, top, 83, bottom, 237, bottom)],
  '0': [arc(160, 160, 68, 94, -90, -450)],
  '1': [line(115, 104, 160, top, 160, bottom), line(110, bottom, 210, bottom)],
  '2': [join(arc(158, 116, 68, 50, -175, 25), line(220, 137, 90, bottom, 232, bottom))],
  '3': [join(arc(149, 111, 72, 45, -151, 90), arc(149, 205, 75, 49, -90, 148))],
  '4': [line(191, top, 80, 191, 243, 191), line(191, top, 191, bottom)],
  '5': [
    line(220, top, 106, top, 98, 151),
    join(line(98, 151, 143, 142), arc(150, 200, 76, 56, -95, 151)),
  ],
  '6': [
    join(
      line(203, 70, 170, 78, 141, 101, 116, 130, 99, 165, 90, 198),
      arc(160, 198, 70, 56, 180, -180),
    ),
  ],
  '7': [line(86, top, 235, top, 132, bottom)],
  '8': [
    line(
      160,
      156,
      115,
      133,
      97,
      111,
      102,
      89,
      126,
      70,
      160,
      66,
      194,
      70,
      218,
      89,
      223,
      111,
      205,
      133,
      160,
      156,
      112,
      180,
      87,
      206,
      94,
      229,
      120,
      248,
      160,
      254,
      200,
      248,
      226,
      229,
      233,
      206,
      208,
      180,
      160,
      156,
    ),
  ],
  '9': [
    join(arc(159, 122, 70, 56, 0, -360), line(229, 122, 225, 165, 211, 204, 188, 237, 153, 254)),
  ],
};
export const guides: Guide[] = Object.entries(definitions).map(([label, strokes]) => ({
  id: `latin-${label}`,
  label,
  strokes,
}));
export const getGuide = (label: string): Guide | undefined =>
  guides.find((guide) => guide.label === label);
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const pathLength = (path: Point[]) =>
  path.slice(1).reduce((sum, p, i) => sum + distance(path[i], p), 0);

/** Uniform arc-length samples avoid weighting slow pointer events more than real line length. */
export function resample(path: Point[], spacing = 4, maxPoints = 1024): Point[] {
  if (!path.length || !Number.isFinite(spacing) || spacing <= 0 || maxPoints < 2) return [];
  if (path.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y))) return [];
  const lengths = [0];
  for (let i = 1; i < path.length; i++)
    lengths.push(lengths[i - 1] + distance(path[i - 1], path[i]));
  const total = lengths[lengths.length - 1];
  if (!total) return [path[0]];
  const intervals = Math.min(Math.floor(maxPoints) - 1, Math.max(1, Math.ceil(total / spacing)));
  const result: Point[] = [path[0]];
  let segment = 1;
  for (let i = 1; i < intervals; i++) {
    const along = (total * i) / intervals;
    while (segment < lengths.length - 1 && lengths[segment] < along) segment++;
    const a = path[segment - 1];
    const b = path[segment];
    const size = lengths[segment] - lengths[segment - 1];
    const ratio = size ? (along - lengths[segment - 1]) / size : 0;
    result.push(pt(a.x + (b.x - a.x) * ratio, a.y + (b.y - a.y) * ratio));
  }
  result.push(path[path.length - 1]);
  return result;
}
export type StrokeFailure = 'short' | 'start' | 'end' | 'direction' | 'shape' | 'coverage';
export interface StrokeResult {
  passed: boolean;
  accuracy: number;
  coverage: number;
  reason?: StrokeFailure;
}
export function validateStroke(input: Point[], target: Point[], tolerance = 20): StrokeResult {
  const fail = (reason: StrokeFailure, accuracy = 0, coverage = 0): StrokeResult => ({
    passed: false,
    reason,
    accuracy,
    coverage,
  });
  if (
    !Number.isFinite(tolerance) ||
    tolerance <= 0 ||
    input.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y)) ||
    target.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y))
  )
    return fail('shape');
  const inputLength = pathLength(input);
  const targetLength = pathLength(target);
  if (
    input.length < 2 ||
    target.length < 2 ||
    targetLength < 1 ||
    inputLength < Math.min(25, targetLength * 0.45)
  )
    return fail('short');
  // Repeated full loops / very long scribbles are not one traversal of the shown stroke.
  if (inputLength > targetLength * 2.2 + tolerance) return fail('shape');
  if (distance(input[0], target[0]) > tolerance * 1.6) return fail('start');
  if (distance(input[input.length - 1], target[target.length - 1]) > tolerance * 1.9)
    return fail('end');
  const reference = resample(target, 4, 512);
  const drawing = resample(input, 4, 1024);
  const projections = drawing.map((p) => {
    let nearest = 0;
    let gap = Infinity;
    reference.forEach((q, index) => {
      const d = distance(p, q);
      if (d < gap) {
        gap = d;
        nearest = index;
      }
    });
    return { nearest, gap };
  });
  const accuracy = projections.filter((p) => p.gap <= tolerance).length / projections.length;
  const coverage =
    reference.filter((p) => drawing.some((q) => distance(p, q) <= tolerance)).length /
    reference.length;
  let reverseTravel = 0;
  let directionalTravel = 0;
  for (let i = 1; i < drawing.length; i++) {
    if (projections[i].gap > tolerance) continue;
    const index = projections[i].nearest;
    const before = reference[Math.max(0, index - 2)];
    const after = reference[Math.min(reference.length - 1, index + 2)];
    const dx = drawing[i].x - drawing[i - 1].x;
    const dy = drawing[i].y - drawing[i - 1].y;
    const tx = after.x - before.x;
    const ty = after.y - before.y;
    const length = Math.hypot(dx, dy);
    const norm = length * Math.hypot(tx, ty);
    if (norm < 0.1) continue;
    const alignment = (dx * tx + dy * ty) / norm;
    if (Math.abs(alignment) > 0.2) directionalTravel += length;
    if (alignment < -0.2) reverseTravel += length;
  }
  if (accuracy < 0.8) return fail('shape', accuracy, coverage);
  if (coverage < 0.78) return fail('coverage', accuracy, coverage);
  if (directionalTravel > 0 && reverseTravel / directionalTravel > 0.3)
    return fail('direction', accuracy, coverage);
  return { passed: true, accuracy, coverage };
}
export function pointsToPath(points: Point[]): string {
  // A stationary pen tap is a visible dot when the renderer uses a round line cap.
  if (points.length === 1)
    return `M${points[0].x.toFixed(1)},${points[0].y.toFixed(1)}L${points[0].x.toFixed(1)},${points[0].y.toFixed(1)}`;
  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');
}
export function pointerPoint(
  clientX: number,
  clientY: number,
  rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
): Point {
  return pt(
    Math.max(0, Math.min(320, ((clientX - rect.left) / rect.width) * 320)),
    Math.max(0, Math.min(320, ((clientY - rect.top) / rect.height) * 320)),
  );
}
