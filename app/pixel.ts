import type { redesign, Stroke, Point } from "./strokes";

const cols = 120,
  rows = 80;
type Forms = ReturnType<typeof redesign>;
function tint(hex: string, amount: number) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (
    "rgb(" +
    rgb
      .map((v) =>
        Math.round(v * (1 - Math.abs(amount)) + Math.max(amount, 0) * 255),
      )
      .join(",") +
    ")"
  );
}

// Convert adjacent cells to horizontal SVG runs, grouped by paint.
export function runs(pixels: string[], width: number) {
  const paths = new Map<string, string>();
  for (let i = 0; i < pixels.length;) {
    const color = pixels[i],
      start = i++;
    if (!color) continue;
    while (i < pixels.length && i % width !== 0 && pixels[i] === color) i++;
    const run =
      "M" +
      (start % width) +
      " " +
      Math.floor(start / width) +
      "h" +
      (i - start) +
      "v1H" +
      (start % width) +
      "Z";
    paths.set(color, (paths.get(color) ?? "") + run);
  }
  return [...paths];
}

export function pixelArt(forms: Forms, soft = true) {
  if (!forms.length) return [];
  const buffer = document.createElement("canvas");
  buffer.width = cols;
  buffer.height = rows;
  const ctx = buffer.getContext("2d", { willReadFrequently: true })!;
  const pixels = Array<string>(cols * rows).fill("");
  ctx.scale(1 / 5, 1 / 5);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  for (const form of forms) {
    const { ink, d, closed, tone, width, span } = form;
    const color = form.color;
    // Keep ownership even where adjacent parts share a paint.
    const owner = form.index + "|";
    const light = tint(color, 0.64),
      dark = tint(color, -0.32);
    const path = new Path2D(d);
    ctx.clearRect(0, 0, 600, 400);
    ctx.lineWidth = Math.max(6, width);
    if (closed) ctx.fill(path);
    else ctx.stroke(path);
    const data = ctx.getImageData(0, 0, cols, rows).data;
    const inside = (i: number) => data[i * 4 + 3] >= 110;
    const detail =
      form.accent ||
      form.open ||
      tone === -2 ||
      (!closed && span < 35) ||
      span < 17;
    const edge = Math.max(1, Math.round(width / 5));
    for (let i = 0; i < pixels.length; i++) {
      const x = i % cols;
      if (!inside(i)) {
        if (detail) continue;
        for (let k = 1; k <= edge; k++) {
          if (
            (x >= k && inside(i - k)) ||
            (x + k < cols && inside(i + k)) ||
            inside(i - cols * k) ||
            inside(i + cols * k)
          ) {
            pixels[i] = owner + ink;
            break;
          }
        }
        continue;
      }
      if (detail) {
        pixels[i] = owner + (form.paint ?? (tone === undefined ? ink : color));
        continue;
      }
      if (!closed || color === ink) {
        pixels[i] = owner + color;
        continue;
      }
      if (
        !inside(i + cols) ||
        !inside(i + 2 * cols) ||
        x === cols - 1 ||
        !inside(i + 1)
      )
        pixels[i] = owner + dark;
      else if (
        (!inside(i - cols) && inside(i + cols * 3)) ||
        (!inside(i - 1) && x > 0)
      )
        pixels[i] = owner + light;
      else pixels[i] = owner + color;
    }
  }
  return soft ? softPaths(pixels, cols) : runs(pixels, cols);
}

export function robot(): Stroke[] {
  const lines: Stroke[] = [];
  function add(tone: number, p: Point[], width = 5) {
    lines.push({
      tone,
      width,
      color: "#191934",
      points: p.map(([x, y]) => [x * 5, y * 5]),
    });
  }
  function box(
    tone: number,
    x: number,
    y: number,
    w: number,
    h: number,
    r = 0,
  ) {
    add(tone, [
      [x + r, y],
      [x + w - r, y],
      [x + w, y + r],
      [x + w, y + h - r],
      [x + w - r, y + h],
      [x + r, y + h],
      [x, y + h - r],
      [x, y + r],
      [x + r, y],
    ]);
  }
  add(
    -1,
    [
      [60, 12],
      [60, 22],
    ],
    10,
  );
  box(1, 56, 5, 8, 8, 2);
  box(0, 40, 49, 40, 24, 6);
  box(-1, 51, 58, 18, 10, 1);
  add(-2, [
    [54, 60],
    [57, 63],
    [54, 66],
  ]);
  add(-2, [
    [59, 65],
    [65, 65],
  ]);
  for (const x of [28, 82]) box(0, x, 30, 10, 15, 2);
  box(0, 34, 19, 52, 36, 5);
  box(-1, 39, 26, 42, 23, 3);
  for (const x of [47, 69]) {
    box(-2, x, 33, 4, 8, 1);
    box(2, x - 3, 42, 4, 1);
  }
  add(-2, [
    [56, 39],
    [58, 41],
    [62, 41],
    [64, 39],
  ]);
  for (const x of [27, 82]) {
    box(0, x, 55, 11, 9, 2);
    box(-2, x + 1, 51, 9, 8, 2);
  }
  return lines;
}

// Follow each color's exposed grid edges. Keep the painted side on the
// right, including around holes and diagonal contacts.
export function softPaths(pixels: string[], width: number) {
  const stride = width + 1;
  const paints = new Map<string, Map<number, number[]>>();
  for (let i = 0; i < pixels.length; i++) {
    const color = pixels[i];
    if (!color) continue;
    const x = i % width,
      v = i + Math.floor(i / width);
    const edges = paints.get(color) ?? new Map<number, number[]>();
    paints.set(color, edges);
    function add(a: number, b: number) {
      const ends = edges.get(a) ?? [];
      ends.push(b);
      edges.set(a, ends);
    }
    if (pixels[i - width] !== color) add(v, v + 1);
    if (x === width - 1 || pixels[i + 1] !== color) add(v + 1, v + 1 + stride);
    if (pixels[i + width] !== color) add(v + 1 + stride, v + stride);
    if (!x || pixels[i - 1] !== color) add(v + stride, v);
  }
  const xy = (v: number) => [v % stride, Math.floor(v / stride)];
  function toward(a: number, b: number) {
    const [x, y] = xy(a),
      [u, v] = xy(b);
    return x + Math.sign(u - x) * 0.375 + "," + (y + Math.sign(v - y) * 0.375);
  }
  return Array.from(paints, ([color, edges]): [string, string] => {
    let d = "";
    for (const start of edges.keys()) {
      while (edges.has(start)) {
        const ring: number[] = [];
        let at = start,
          delta = 0;
        do {
          ring.push(at);
          const ends = edges.get(at)!;
          const right =
            Math.abs(delta) === 1 ? delta * stride : -Math.sign(delta);
          const j = ends.length > 1 ? Math.max(0, ends.indexOf(at + right)) : 0;
          const next = ends.splice(j, 1)[0];
          if (!ends.length) edges.delete(at);
          delta = next - at;
          at = next;
        } while (at !== start);
        const corners = ring.filter(
          (v, i) =>
            2 * v !==
            ring[(i + ring.length - 1) % ring.length] +
              ring[(i + 1) % ring.length],
        );
        corners.forEach((v, i) => {
          const prev = corners[(i + corners.length - 1) % corners.length],
            next = corners[(i + 1) % corners.length];
          d +=
            (i ? "L" : "M") +
            toward(v, prev) +
            "Q" +
            xy(v) +
            " " +
            toward(v, next);
        });
        d += "Z";
      }
    }
    return [color, d];
  });
}
