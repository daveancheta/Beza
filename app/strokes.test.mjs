import test from "node:test";
import assert from "node:assert/strict";
import { clean, raw } from "./strokes.ts";

test("straightens a shaky line without changing its endpoints", () => {
  const p = Array.from({ length: 101 }, (_, i) => [
    i,
    20 + Math.sin((i * Math.PI) / 2),
  ]);
  assert.equal(clean(p, 55, true), "M0,20 L100,20");
  assert.equal(clean(p, 0, false), raw(p));
});
test("fits an uneven oval once, preserving loops traced twice", () => {
  const p = Array.from({ length: 101 }, (_, i) => {
    const a = (i * Math.PI) / 50;
    return [100 + 70 * Math.cos(a) + Math.sin(a * 9), 90 + 40 * Math.sin(a)];
  });
  assert.match(clean(p, 55, true), / A.* A.* Z$/);
  assert.doesNotMatch(clean([...p, ...p], 55, true), / A/);
});
test("recognizes a nearly closed box but leaves an open one alone", () => {
  const box = [
    [0, 0],
    [80, 1],
    [79, 60],
    [1, 59],
    [0, 4],
  ];
  assert.equal(clean(box, 55, true), "M0,0 H80 V60 H0 Z");
  assert.doesNotMatch(clean(box.slice(0, -1), 55, true), / Z/);
  assert.doesNotMatch(clean(box, 55, false), / Z/);
});
test("retains dots and curves without invalid coordinates", () => {
  assert.equal(clean([[1, 2]], 55, true), "M1,2 l0.01 0");
  const curve = clean(
    [
      [0, 0],
      [20, 30],
      [40, 40],
      [60, 30],
      [80, 0],
    ],
    55,
    true,
  );
  assert.match(curve, / C/);
  assert.doesNotMatch(curve, /NaN|Infinity/);
});

import { redesign } from "./strokes.ts";
const stroke = (points) => ({ points, width: 4, color: "#111" });
test("joins reversed edges and retains the underlying sketch", () => {
  const lines = [
    [
      [0, 0],
      [100, 0],
    ],
    [
      [99, 99],
      [100, 1],
    ],
    [
      [1, 100],
      [99, 100],
    ],
    [
      [0, 0],
      [0, 100],
    ],
  ].map(stroke);
  const before = structuredClone(lines);
  const forms = redesign(lines, 55, true, 0, 0);
  assert.equal(forms.length, 1);
  assert.equal(forms[0].closed, true);
  assert.match(forms[0].d, /Z$/);
  assert.deepEqual(lines, before);
});
test("layers details over larger shapes and rotates colors without changing geometry", () => {
  const lines = [
    [
      [20, 20],
      [30, 20],
      [30, 30],
      [20, 30],
      [20, 20],
    ],
    [
      [0, 0],
      [100, 0],
      [100, 100],
      [0, 100],
      [0, 0],
    ],
    [
      [30, 65],
      [50, 75],
      [70, 65],
    ],
  ].map(stroke);
  const forms = redesign(lines, 55, true, 0, 0);
  assert.deepEqual(
    forms.map((f) => f.index),
    [1, 0, 2],
  );
  assert.equal(forms[2].closed, false);
  const alternate = redesign(lines, 55, true, 0, 1);
  assert.notEqual(forms[0].color, alternate[0].color);
  assert.equal(forms[0].d, alternate[0].d);
});

import { runs, robot } from "./pixel.ts";
test("pixel SVG runs respect row boundaries and transparent cells", () => {
  assert.deepEqual(runs(["red", "red", "red", "", "blue", "red"], 3), [
    ["red", "M0 0h3v1H0ZM2 1h1v1H2Z"],
    ["blue", "M1 1h1v1H1Z"],
  ]);
});
test("robot preserves the face and highlight layers", () => {
  const sample = robot();
  const forms = redesign(sample, 55, true, 0, 0);
  assert.equal(forms.length, sample.length);
  assert.ok(forms.some((f) => f.tone === -2 && f.closed));
  assert.ok(forms.every((f) => !f.d.includes("NaN")));
});

import { softPaths } from "./pixel.ts";
test("soft pixel corners preserve islands and holes", () => {
  const ring = softPaths(["a", "a", "a", "a", "", "a", "a", "a", "a"], 3)[0][1];
  assert.equal(ring.match(/Z/g).length, 2);
  assert.equal(ring.match(/Q/g).length, 8);
  const islands = softPaths(["a", "", "", "a"], 2)[0][1];
  assert.equal(islands.match(/Z/g).length, 2);
  assert.equal(softPaths(["a", "a", "a", "a"], 2)[0][1].match(/Q/g).length, 4);
});
test("manual colors survive sorting, style switches and joined outlines", () => {
  const small = {
    ...stroke([
      [20, 20],
      [40, 20],
      [40, 40],
      [20, 40],
      [20, 20],
    ]),
    paint: "#ab1133",
  };
  const large = {
    ...stroke([
      [0, 0],
      [100, 0],
      [100, 100],
      [0, 100],
      [0, 0],
    ]),
    paint: "#123456",
  };
  for (const style of [0, 1, 2, 3]) {
    const forms = redesign([small, large], 55, true, style, 0);
    assert.deepEqual(
      forms.map((f) => [f.index, f.color]),
      [
        [1, large.paint],
        [0, small.paint],
      ],
    );
  }
  const outline = redesign(
    [
      stroke([
        [0, 0],
        [80, 0],
        [80, 80],
      ]),
      stroke([
        [80, 80],
        [0, 80],
        [0, 0],
      ]),
      small,
    ],
    55,
    true,
    0,
    0,
  );
  assert.equal(outline.length, 2);
  assert.equal(outline[1].index, 2);
  assert.equal(outline[1].color, small.paint);
});

import { presets, shapeGeometry } from "./shapes.ts";
test("presets stay closed, colored and exact across smoothing levels", () => {
  for (const kind of presets) {
    const geometry = shapeGeometry(kind, [220, 160], [100, 60]);
    const line = { ...stroke(geometry.points), ...geometry, paint: "#ef5600" };
    for (const strength of [0, 55, 100]) {
      const [form] = redesign([line], strength, true, 1, 0);
      assert.equal(form.d, geometry.path);
      assert.match(form.d, /Z$/);
      assert.equal(form.closed, true);
      assert.equal(form.color, line.paint);
    }
  }
});
test("tap placement fits the sheet and reverse dragging preserves the shape", () => {
  for (const kind of presets) {
    const tap = shapeGeometry(kind, [599, 399], [599, 399]);
    assert.ok(
      tap.points.every(([x, y]) => x >= 0 && x <= 600 && y >= 0 && y <= 400),
    );
    assert.deepEqual(
      shapeGeometry(kind, [120, 180], [40, 50]),
      shapeGeometry(kind, [40, 50], [120, 180]),
    );
  }
});
import { parts, placePart } from "./parts.ts";
test("every character piece supports tap, drag, mirror and all redesign styles", () => {
  assert.equal(new Set(parts.map((p) => p.name)).size, 36);
  for (const item of parts) {
    const tap = placePart(item, [599, 399], [599, 399], false, "#ff8844");
    assert.ok(
      tap[0].points.every(([x, y]) => x >= 0 && x <= 600 && y >= 0 && y <= 400),
    );
    const layers = placePart(item, [110, 140], [10, 40], true, "#ff8844");
    assert.equal(layers.length, item.layers.length);
    for (const style of [0, 1, 2, 3]) {
      const result = redesign(layers, 80, true, style, 0);
      assert.deepEqual(
        result.map((f) => f.d),
        layers.map((l) => l.path),
      );
      assert.ok(result.every((f) => !f.d.match(/NaN|Infinity|undefined/)));
      assert.deepEqual(
        result.map((f) => f.color),
        layers.map((l) => l.paint),
      );
    }
  }
});
test("mirror swaps the arm horizontally and leaves open smiles open", () => {
  const arm = parts.find((item) => item.name === "Arm");
  assert.match(
    placePart(arm, [0, 0], [100, 100], true, "#ffffff")[0].path,
    /^M18 9/,
  );
  const smile = parts.find((item) => item.name === "Smile");
  assert.equal(
    redesign(
      placePart(smile, [0, 0], [100, 100], false, "#ffffff"),
      55,
      true,
      0,
      0,
    )[0].closed,
    false,
  );
});

import { moveTargets, translateStrokes } from "./strokes.ts";
test("dragging a paw pad moves the paw as one piece without changing its neighbor", () => {
  const paw = parts.find((p) => p.name === "Paw");
  const layers = placePart(paw, [100, 100], [200, 200], false, "#123456");
  const lines = [...layers, ...layers];
  const before = structuredClone(lines);
  const ids = moveTargets(lines, 1, true);
  assert.deepEqual(ids, [0, 1]);
  const next = translateStrokes(lines, ids, 10, -20);
  assert.deepEqual(next[0].points[0], [110, 80]);
  assert.match(next[0].path, /^M122 130/);
  assert.match(next[1].path, /^M\s*136 145/);
  assert.equal(next[2], lines[2]);
  assert.deepEqual(lines, before);
});
test("move all clamps as one group, preserving arc radii and colors", () => {
  const circle = {
    ...shapeGeometry("Circle", [100, 100], [150, 150]),
    width: 4,
    color: "#ffffff",
  };
  const line = stroke([
    [300, 300],
    [400, 350],
  ]);
  const moved = translateStrokes([circle, line], [0, 1], 500, 500);
  assert.deepEqual(moved[1].points[1], [600, 400]);
  assert.match(moved[0].path, /^M300,175 A25 25 0 1 0 350,175/);
  assert.equal(moved[0].color, circle.color);
});
test("joined outlines move together only in redesign", () => {
  const lines = [
    stroke([
      [0, 0],
      [80, 0],
      [80, 80],
    ]),
    stroke([
      [80, 80],
      [0, 80],
      [0, 0],
    ]),
  ];
  assert.deepEqual(moveTargets(lines, 0, true), [0, 1]);
  assert.deepEqual(moveTargets(lines, 0, false), [0]);
});
import { rotateStrokes, rotationCenter } from "./strokes.ts";
test("rotation keeps accents attached and other parts unchanged", () => {
  const paw = parts.find((p) => p.name === "Paw");
  const layers = placePart(paw, [100, 100], [200, 200], false, "#123456");
  const lines = [...layers, ...layers];
  const ids = moveTargets(lines, 1, true);
  const next = rotateStrokes(lines, ids, 90);
  assert.deepEqual(next[0].points[0], [200, 100]);
  assert.match(next[1].path, /^M135,126/);
  assert.equal(next[2], lines[2]);
  assert.deepEqual(lines[0].points[0], [100, 100]);
});
test("rotate all preserves spacing, arc axes and absolute line commands", () => {
  const oval = {
    ...shapeGeometry("Oval", [100, 100], [200, 150]),
    color: "#ffffff",
    width: 4,
  };
  const line = stroke([
    [250, 200],
    [300, 250],
  ]);
  const ids = [0, 1];
  const next = rotateStrokes([oval, line], ids, 90);
  assert.deepEqual(rotationCenter(next, ids), [200, 175]);
  assert.match(next[0].path, /^M250,75A50 25 90 1 0 250,175/);
  assert.deepEqual(next[1].points[1], [125, 275]);
  for (const item of parts) {
    const layers = placePart(item, [100, 100], [200, 200], false, "#ffffff");
    const result = rotateStrokes(
      layers,
      layers.map((_, i) => i),
      45,
    );
    assert.ok(result.every((l) => !l.path.match(/NaN|Infinity|[HV]/)));
  }
});

import { elements } from "./parts.ts";

test("ready-made elements keep their colors and move as one object", () => {
  assert.equal(new Set(elements.map(item => item.name)).size, 14);
  for (const item of elements) {
    const layers = placePart(item, [300,200], [300,200], false, "#abcdef");
    const ids = layers.map((_, i) => i);
    assert.deepEqual(moveTargets([...layers,...layers], ids.at(-1), true), ids);
    const turned = rotateStrokes(layers, ids, 30);
    for (const layer of turned) {
      assert.match(layer.path, /^M.*Z$/);
      assert.doesNotMatch(layer.path, /NaN|undefined/);
    }
    for (let style = 0; style < 4; style++) {
      const forms = redesign(layers, 55, true, style, 0);
      assert.deepEqual(forms.map(f => f.color), item.layers.map(l => l[1]));
      assert.ok(forms.every(f => f.closed));
    }
  }
});
