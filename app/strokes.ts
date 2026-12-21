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

export type Stroke = {
  component?: boolean;
  accent?: boolean;
  open?: boolean;
  path?: string;
  paint?: string;
  tone?: number;
  points: Point[];
  color: string;
  width: number;
};
export const styles = [
  {
    name: "Pixel",
    ink: "#191934",
    colors: ["#7484ff", "#ffae2c", "#ff89b7", "#8fe7d7", "#ac8aff"],
    weight: 1,
    offset: 0,
  },
  {
    name: "Sticker",
    ink: "#24192f",
    colors: ["#52e3b6", "#ff91bf", "#ffdb49", "#a89bff", "#ff8556"],
    weight: 1.2,
    offset: 4,
  },
  {
    name: "Sorbet",
    ink: "#60415c",
    colors: ["#ffb69e", "#ffe097", "#bce6be", "#d7bdff", "#ffaeca"],
    weight: 0.75,
    offset: 0,
  },
  {
    name: "Comic",
    ink: "#20152c",
    colors: ["#ff565d", "#ffda25", "#50cbff", "#bb83ff", "#9ced53"],
    weight: 1.65,
    offset: 6,
  },
];

function bounds(p: Point[]) {
  let x = Infinity,
    y = Infinity,
    r = -Infinity,
    b = -Infinity;
  for (const [u, v] of p) {
    x = Math.min(x, u);
    y = Math.min(y, v);
    r = Math.max(r, u);
    b = Math.max(b, v);
  }
  return { w: r - x, h: b - y };
}
function loop(p: Point[]) {
  const { w, h } = bounds(p);
  if (
    Math.min(w, h) < 5 ||
    distance(p[0], p[p.length - 1]) >
      Math.min(26, Math.max(4, Math.min(w, h) * 0.24))
  )
    return false;
  let area = 0;
  for (let i = 0; i < p.length; i++) {
    const [x, y] = p[i],
      [a, b] = p[(i + 1) % p.length];
    area += x * b - y * a;
  }
  return Math.abs(area) > 0.22 * w * h;
}

// Join nearby stroke ends in either direction, committing only completed loops.
function contours(lines: Stroke[]) {
  const used = new Set<number>();
  const closed = lines.map((line) => !!line.path || loop(line.points));
  const groups: (Stroke & { index: number; members: number[] })[] = [];
  for (const [i, line] of lines.entries()) {
    if (used.has(i)) continue;
    let points = line.points;
    const chain = new Set([i]);
    if (!closed[i] && distance(points[0], points[points.length - 1]) > 8) {
      while (chain.size < 24) {
        const tip = points[points.length - 1];
        let nearest = 10,
          index = -1,
          reverse = false;
        for (let j = i + 1; j < lines.length; j++) {
          if (used.has(j) || closed[j] || chain.has(j)) continue;
          const p = lines[j].points;
          if (p.length < 2) continue;
          const a = distance(tip, p[0]),
            b = distance(tip, p[p.length - 1]);
          if (Math.min(a, b) < nearest) {
            nearest = Math.min(a, b);
            reverse = b < a;
            index = j;
          }
        }
        if (index < 0) break;
        chain.add(index);
        const next = lines[index].points;
        points = points.concat(reverse ? [...next].reverse() : next);
        if (loop(points)) break;
      }
    }
    if (chain.size > 1 && loop(points)) {
      for (const id of chain) used.add(id);
      groups.push({ ...line, points, index: i, members: [...chain] });
    } else groups.push({ ...line, index: i, members: [i] });
  }
  return groups;
}

export function partColor(
  styleIndex: number,
  tone: number | undefined,
  fallback: string,
) {
  const style = styles[styleIndex];
  return tone === undefined
    ? fallback
    : tone === -1
      ? style.ink
      : tone === -2
        ? "#dffff9"
        : style.colors[tone];
}
export function redesign(
  lines: Stroke[],
  strength: number,
  shapes: boolean,
  styleIndex: number,
  variation: number,
) {
  const style = styles[styleIndex];
  const forms = contours(lines).map(
    ({
      points,
      width,
      tone,
      index,
      paint,
      component,
      accent,
      open,
      path: preset,
    }) => {
      const { w, h } = bounds(points);
      const closed = !open && (!!preset || loop(points));
      const path =
        preset ??
        (tone === undefined ? clean(points, strength, shapes) : raw(points));
      const d = closed && !path.endsWith("Z") ? path + " Z" : path;
      return {
        d,
        closed,
        tone,
        paint,
        component,
        accent,
        open,
        area: w * h,
        span: Math.max(w, h),
        width: Math.max(2, width * style.weight),
        index,
      };
    },
  );
  // Keep character pieces in placement order, including their accent layers.
  if (!lines.some((line) => line.tone !== undefined)) {
    const firstPart = forms.findIndex((form) => form.component);
    const overlay = firstPart < 0 ? [] : forms.splice(firstPart);
    forms.sort(
      (a, b) =>
        Number(b.closed) - Number(a.closed) || (a.closed ? b.area - a.area : 0),
    );
    forms.push(...overlay);
  }
  return forms.map((form) => ({
    ...form,
    ink: style.ink,
    offset: style.offset,
    color:
      form.paint ??
      partColor(
        styleIndex,
        form.tone,
        style.colors[(form.index + variation) % style.colors.length],
      ),
  }));
}

// An accent belongs to the immediately preceding base, even after recoloring.
export function moveTargets(
  lines: Stroke[],
  index: number,
  redesigning: boolean,
) {
  if (lines[index]?.component) {
    let first = index;
    while (first > 0 && lines[first].accent) first--;
    const ids = [first];
    while (lines[first + ids.length]?.accent) ids.push(first + ids.length);
    return ids;
  }
  if (redesigning)
    return (
      contours(lines).find((group) => group.index === index)?.members ?? [index]
    );
  return [index];
}

// Presets use absolute SVG commands. Arc radii, rotation and flags stay fixed.
function shiftPath(path: string, dx: number, dy: number) {
  let command = "",
    n = 0;
  return path.replace(
    /[MLQCHVAZ]|-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/gi,
    (token) => {
      if (/^[A-Z]$/.test(token)) {
        command = token;
        n = 0;
        return token;
      }
      const position = n++;
      if (command === "A" && position % 7 < 5) return token;
      const horizontal =
        command === "H" ||
        (command !== "V" &&
          (command === "A" ? position % 7 === 5 : position % 2 === 0));
      return String(+(Number(token) + (horizontal ? dx : dy)).toFixed(4));
    },
  );
}

export function translateStrokes(
  lines: Stroke[],
  ids: number[],
  dx: number,
  dy: number,
) {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const id of ids)
    for (const [x, y] of lines[id].points) {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  dx = Math.max(-minX, Math.min(600 - maxX, dx));
  dy = Math.max(-minY, Math.min(400 - maxY, dy));
  if (!dx && !dy) return lines;
  const next = lines.slice();
  for (const i of ids) {
    const line = lines[i];
    next[i] = {
      ...line,
      points: line.points.map(([x, y]) => [x + dx, y + dy]),
      path: line.path ? shiftPath(line.path, dx, dy) : undefined,
    };
  }
  return next;
}

export function rotationCenter(lines: Stroke[], ids: number[]): Point {
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity;
  for (const id of ids)
    for (const [x, y] of lines[id].points) {
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  return [(left + right) / 2, (top + bottom) / 2];
}

// Preset geometry uses absolute commands. Expand horizontal and vertical
// segments to lines, and rotate the axes of ellipses with their endpoints.
function rotatePath(path: string, turn: (p: Point) => Point, degrees: number) {
  let x = 0,
    y = 0;
  return path.replace(
    /([MLQCHVAZ])([^MLQCHVAZ]*)/g,
    (_, command: string, args: string) => {
      if (command === "Z") return "Z";
      const numbers = args.trim().split(/[ ,]+/).map(Number);
      if (command === "H" || command === "V") {
        if (command === "H") x = numbers[0];
        else y = numbers[0];
        return "L" + turn([x, y]);
      }
      if (command === "A") {
        numbers[2] = +(numbers[2] + degrees).toFixed(5);
        x = numbers[5];
        y = numbers[6];
        return "A" + numbers.slice(0, 5).join(" ") + " " + turn([x, y]);
      }
      const pairs: string[] = [];
      for (let i = 0; i < numbers.length; i += 2) {
        x = numbers[i];
        y = numbers[i + 1];
        pairs.push(turn([x, y]).join(","));
      }
      return command + pairs.join(" ");
    },
  );
}

export function rotateStrokes(
  lines: Stroke[],
  ids: number[],
  degrees: number,
  center = rotationCenter(lines, ids),
) {
  if (!ids.length || !Number.isFinite(degrees) || degrees % 360 === 0)
    return lines;
  const theta = (degrees * Math.PI) / 180,
    c = Math.cos(theta),
    s = Math.sin(theta);
  const [cx, cy] = center;
  function turn([x, y]: Point): Point {
    return [
      +(cx + (x - cx) * c - (y - cy) * s).toFixed(5),
      +(cy + (x - cx) * s + (y - cy) * c).toFixed(5),
    ];
  }
  const next = lines.slice();
  for (const id of ids) {
    const line = lines[id];
    next[id] = {
      ...line,
      points: line.points.map(turn),
      path: line.path ? rotatePath(line.path, turn, degrees) : undefined,
    };
  }
  return next;
}
