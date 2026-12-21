export type Point = [number, number];
const distance = ([x, y]: Point, [a, b]: Point) => Math.hypot(x - a, y - b);
const xy = ([x, y]: Point) => [+x.toFixed(2), +y.toFixed(2)].join(",");
export function raw(points: Point[]) {
  return (
    "M" + points.map(xy).join(" L") + (points.length === 1 ? " l0.01 0" : "")
  );
}
function deviation([x, y]: Point, [a, b]: Point, [c, d]: Point) {
  const u = c - a,
    v = d - b;
  const t = Math.min(
    1,
    Math.max(0, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1)),
  );
  return Math.hypot(x - a - t * u, y - b - t * v);
}
// Iterative Douglas-Peucker simplification keeps meaningful bends.
function simplify(p: Point[], tolerance: number) {
  const end = p.length - 1,
    keep = new Set([0, end]),
    stack = [[0, end]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    let max = tolerance,
      split = -1;
    for (let i = a + 1; i < b; i++) {
      const error = deviation(p[i], p[a], p[b]);
      if (error > max) {
        max = error;
        split = i;
      }
    }
    if (split !== -1) {
      keep.add(split);
      stack.push([a, split], [split, b]);
    }
  }
  return p.filter((_, i) => keep.has(i));
}

function recognize(p: Point[]) {
  let left = Infinity,
    right = -Infinity,
    top = Infinity,
    bottom = -Infinity,
    length = 0;
  p.forEach(([x, y], i) => {
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
    if (i) length += distance(p[i - 1], p[i]);
  });
  const first = p[0],
    last = p[p.length - 1],
    gap = distance(first, last);
  if (
    gap > 24 &&
    length < gap * 1.18 &&
    p.every((q) => deviation(q, first, last) < Math.min(7, 2 + gap * 0.024))
  ) {
    return raw([first, last]);
  }
  const w = right - left,
    h = bottom - top,
    short = Math.min(w, h);
  if (
    short < 16 ||
    gap > short * 0.26 ||
    length + gap < 2 * Math.hypot(w, h) * 0.94
  )
    return;
  // Sample along segments as well as vertices so sparse polygons stay distinct.
  const samples: Point[] = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length];
    const count = Math.ceil(distance(a, b) / 4);
    for (let j = 0; j < count; j++)
      samples.push([
        a[0] + ((b[0] - a[0]) * j) / count,
        a[1] + ((b[1] - a[1]) * j) / count,
      ]);
  }
  const edge = Math.min(9, short * 0.085);
  if (
    Math.abs(length + gap - 2 * (w + h)) < 0.32 * (w + h) &&
    samples.every(
      ([x, y]) => Math.min(x - left, right - x, y - top, bottom - y) <= edge,
    )
  ) {
    return (
      "M" +
      xy([left, top]) +
      " H" +
      +right.toFixed(2) +
      " V" +
      +bottom.toFixed(2) +
      " H" +
      +left.toFixed(2) +
      " Z"
    );
  }
  const cx = (left + right) / 2,
    cy = (top + bottom) / 2;
  const errors = samples.map(([x, y]) =>
    Math.abs(Math.hypot(((x - cx) * 2) / w, ((y - cy) * 2) / h) - 1),
  );
  const circumference =
    (Math.PI * (3 * (w + h) - Math.sqrt((3 * w + h) * (w + 3 * h)))) / 2;
  if (
    errors.every((e) => e < 0.23) &&
    errors.reduce((a, b) => a + b, 0) / errors.length < 0.083 &&
    Math.abs(length + gap - circumference) < circumference * 0.23
  ) {
    const rx = Math.abs(w - h) < short * 0.09 ? (w + h) / 4 : w / 2;
    const ry = Math.abs(w - h) < short * 0.09 ? rx : h / 2;
    const arc = " A" + xy([rx, ry]) + " 0 1 0 ";
    return (
      "M" +
      xy([cx - rx, cy]) +
      arc +
      xy([cx + rx, cy]) +
      arc +
      xy([cx - rx, cy]) +
      " Z"
    );
  }
}

export function clean(points: Point[], strength: number, shapes: boolean) {
  if (points.length < 3) return raw(points);
  const p = simplify(points, 0.65);
  if (shapes) {
    const shape = recognize(p);
    if (shape) return shape;
  }
  if (!strength) return raw(points);
  const nodes = simplify(p, 0.35 + strength * 0.055);
  if (nodes.length < 3) return raw(nodes);
  // Limit each tangent to its local segment and stop at sharp corners.
  function handle(i: number, span: number): Point {
    const at = nodes[i],
      a = nodes[i - 1],
      b = nodes[i + 1];
    if (!a || !b) return at;
    const before = distance(a, at),
      after = distance(at, b),
      chord = distance(a, b);
    if (chord * chord < before * before + after * after + 0.35 * before * after)
      return at;
    const scale = span / (3 * chord);
    return [at[0] + (b[0] - a[0]) * scale, at[1] + (b[1] - a[1]) * scale];
  }
  let path = "M" + xy(nodes[0]);
  for (let i = 1; i < nodes.length; i++) {
    const span = distance(nodes[i - 1], nodes[i]);
    path +=
      " C" +
      xy(handle(i - 1, span)) +
      " " +
      xy(handle(i, -span)) +
      " " +
      xy(nodes[i]);
  }
  return path;
}
