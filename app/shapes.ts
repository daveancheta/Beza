import type { Point } from "./strokes";

export const presets = [
  "Square",
  "Rectangle",
  "Circle",
  "Oval",
  "Triangle",
  "Diamond",
  "Hexagon",
  "Star",
  "Heart",
] as const;
export type Preset = (typeof presets)[number];

export function shapeGeometry(kind: Preset, start: Point, end: Point) {
  const [a, b] = start;
  let w = Math.abs(end[0] - a),
    h = Math.abs(end[1] - b);
  const tap = Math.max(w, h) < 5;
  if (tap) {
    w = 90;
    h = kind === "Rectangle" || kind === "Oval" ? 60 : 90;
  }
  if (kind === "Square" || kind === "Circle")
    w = h = Math.min(400, Math.max(w, h));
  w = Math.max(8, w);
  h = Math.max(8, h);
  const x = Math.max(
    0,
    Math.min(600 - w, tap ? a - w / 2 : Math.min(a, end[0])),
  );
  const y = Math.max(
    0,
    Math.min(400 - h, tap ? b - h / 2 : Math.min(b, end[1])),
  );
  const point = (u: number, v: number): Point => [x + w * u, y + h * v];
  const corners = [point(0, 0), point(1, 0), point(1, 1), point(0, 1)];
  let vertices = corners;
  switch (kind) {
    case "Circle":
    case "Oval": {
      const arc = " A" + w / 2 + " " + h / 2 + " 0 1 0 ";
      return {
        points: corners,
        path:
          "M" +
          point(0, 0.5) +
          arc +
          point(1, 0.5) +
          arc +
          point(0, 0.5) +
          " Z",
      };
    }
    case "Heart":
      return {
        points: corners,
        path:
          "M" +
          point(0.5, 1) +
          " C" +
          point(0.4, 0.88) +
          " " +
          point(0, 0.6) +
          " " +
          point(0, 0.3) +
          " C" +
          point(0, -0.04) +
          " " +
          point(0.34, -0.1) +
          " " +
          point(0.5, 0.19) +
          " C" +
          point(0.66, -0.1) +
          " " +
          point(1, -0.04) +
          " " +
          point(1, 0.3) +
          " C" +
          point(1, 0.6) +
          " " +
          point(0.6, 0.88) +
          " " +
          point(0.5, 1) +
          " Z",
      };
    case "Triangle":
      vertices = [point(0.5, 0), point(1, 1), point(0, 1)];
      break;
    case "Diamond":
      vertices = [point(0.5, 0), point(1, 0.5), point(0.5, 1), point(0, 0.5)];
      break;
    case "Hexagon":
      vertices = [
        point(0.25, 0),
        point(0.75, 0),
        point(1, 0.5),
        point(0.75, 1),
        point(0.25, 1),
        point(0, 0.5),
      ];
      break;
    case "Star":
      vertices = Array.from({ length: 10 }, (_, i) => {
        const angle = (i * Math.PI) / 5,
          r = i % 2 ? 0.22 : 0.5;
        return point(0.5 + Math.sin(angle) * r, 0.5 - Math.cos(angle) * r);
      });
      break;
  }
  return { points: corners, path: "M" + vertices.join(" L") + " Z" };
}
