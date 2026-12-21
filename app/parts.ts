import type { Point, Stroke } from "./strokes";

// Absolute SVG coordinate pairs on a 100-unit design grid.
const ink = "#211c30",
  pink = "#ff91ae",
  white = "#fffdf7",
  gold = "#ffcf49";
function oval(x: number, y: number, w: number, h: number) {
  const a = w * 0.552,
    b = h * 0.552;
  return [
    "M",
    x - w,
    y,
    "C",
    x - w,
    y - b,
    x - a,
    y - h,
    x,
    y - h,
    "C",
    x + a,
    y - h,
    x + w,
    y - b,
    x + w,
    y,
    "C",
    x + w,
    y + b,
    x + a,
    y + h,
    x,
    y + h,
    "C",
    x - a,
    y + h,
    x - w,
    y + b,
    x - w,
    y,
    "Z",
  ].join(" ");
}
type Layer = [string, string?];
function part(
  group: string,
  name: string,
  w: number,
  h: number,
  base: string,
  ...layers: Layer[]
) {
  return {
    group,
    name,
    w,
    h,
    layers: layers[0]?.[0] === base ? layers : [[base] as Layer, ...layers],
  };
}
const eyes = oval(23, 49, 15, 35) + oval(77, 49, 15, 35);
const glints = oval(19, 36, 6, 10) + oval(73, 36, 6, 10);
const heart =
  "M50 95 C26 73 3 56 3 30 C3 3 33 1 50 24 C67 1 97 3 97 30 C97 56 74 73 50 95 Z";
const sparkle = "M50 2 Q57 44 98 50 Q57 56 50 98 Q43 56 2 50 Q43 44 50 2 Z";
export const parts = [
  part(
    "Body",
    "Head",
    156,
    132,
    "M5 55 C5 21 21 5 50 5 C79 5 95 21 95 55 C95 85 79 95 50 95 C21 95 5 85 5 55 Z",
  ),
  part(
    "Body",
    "Belly",
    112,
    120,
    "M50 4 C78 4 97 50 94 72 Q92 96 50 96 Q8 96 6 72 C3 50 22 4 50 4 Z",
    [oval(50, 66, 28, 23), white],
  ),
  part(
    "Body",
    "Bean",
    140,
    170,
    "M52 4 C88 5 84 39 94 63 C107 99 49 100 24 91 C-8 79 9 48 14 32 Q21 2 52 4 Z",
  ),
  part(
    "Body",
    "Puff",
    168,
    145,
    "M23 20 C31 0 66 0 75 19 Q99 18 91 46 C108 63 91 85 75 81 C67 101 33 101 25 82 Q-4 84 9 51 Q-3 21 23 20 Z",
  ),
  part(
    "Body",
    "Robo head",
    160,
    116,
    "M20 6 H80 Q95 6 95 23 V77 Q95 94 80 94 H20 Q5 94 5 77 V23 Q5 6 20 6 Z",
    [
      "M24 22 H76 Q86 22 86 34 V66 Q86 78 76 78 H24 Q14 78 14 66 V34 Q14 22 24 22 Z",
      ink,
    ],
  ),
  part("Body", "Tummy", 80, 76, oval(50, 50, 44, 46), [
    oval(50, 54, 6, 5),
    pink,
  ]),
  part("Eyes", "Bright", 78, 38, eyes, [eyes, ink], [glints, white]),
  part("Eyes", "Happy", 82, 26, "M3 75 Q21 0 41 75 M59 75 Q79 0 97 75"),
  part("Eyes", "Sleepy", 82, 22, "M3 28 Q22 95 41 28 M59 28 Q78 95 97 28"),
  part(
    "Eyes",
    "Wink",
    76,
    36,
    oval(23, 49, 15, 35),
    [oval(23, 49, 15, 35), ink],
    [oval(19, 36, 6, 10), white],
    ["M60 50 Q78 16 97 50 Q79 39 60 60 Z", ink],
  ),
  part(
    "Eyes",
    "Sparkly",
    40,
    46,
    oval(50, 50, 43, 46),
    [oval(50, 50, 40, 43), ink],
    [oval(35, 32, 16, 15) + oval(66, 64, 9, 8), white],
  ),
  part("Eyes", "Hearts", 34, 31, heart, [heart, pink]),
  part("Face", "Smile", 40, 22, "M6 20 Q50 131 94 20"),
  part("Face", "Kitty", 46, 20, "M4 32 Q27 118 50 36 Q73 118 96 32"),
  part(
    "Face",
    "Laugh",
    42,
    34,
    "M6 16 Q50 25 94 16 C91 117 9 117 6 16 Z",
    ["M8 20 Q50 28 92 20 C89 113 11 113 8 20 Z", ink],
    ["M22 67 Q50 43 78 67 Q50 101 22 67 Z", pink],
  ),
  part(
    "Face",
    "Nose",
    22,
    16,
    "M8 30 Q5 6 50 6 Q95 6 92 30 L61 88 Q50 99 39 88 Z",
    [oval(39, 29, 15, 9), white],
  ),
  part("Face", "Blush", 28, 14, oval(50, 50, 46, 43), [
    oval(50, 50, 46, 43),
    pink,
  ]),
  part("Face", "Whiskers", 42, 34, "M4 10 L88 37 M6 50 H94 M4 90 L88 65"),
  part("Ears", "Cat", 58, 60, "M5 90 Q8 5 24 5 Q40 5 96 74 Z", [
    "M22 71 L28 27 L67 62 Z",
    pink,
  ]),
  part(
    "Ears",
    "Bunny",
    44,
    103,
    "M29 94 C-10 37 4 4 35 4 C75 4 86 55 87 91 Z",
    ["M39 82 Q-4 18 37 17 Q58 20 70 79 Z", pink],
  ),
  part("Ears", "Bear", 55, 55, oval(50, 50, 46, 46), [
    oval(50, 50, 27, 27),
    pink,
  ]),
  part(
    "Ears",
    "Puppy",
    51,
    85,
    "M91 15 C78 -3 20 5 7 52 C-3 94 43 112 66 79 Q80 57 91 15 Z",
  ),
  part("Ears", "Horn", 42, 60, "M8 85 Q55 55 68 5 Q95 38 86 92 Z", [
    "M29 68 L88 74 L87 59 L44 53 Z",
    gold,
  ]),
  part(
    "Ears",
    "Antenna",
    42,
    65,
    "M42 92 L42 30 H58 V92 Z",
    [oval(50, 24, 30, 20), gold],
    [oval(41, 18, 9, 5), white],
  ),
  part(
    "Limbs",
    "Arm",
    54,
    75,
    "M82 9 C52 -5 17 37 8 66 C-2 103 44 101 59 79 Q109 23 82 9 Z",
  ),
  part(
    "Limbs",
    "Wave",
    68,
    80,
    "M92 79 Q70 46 52 38 C63 5 45 1 37 26 C20 -9 10 8 21 32 C-7 22 4 47 21 53 Q48 106 76 93 Z",
  ),
  part(
    "Limbs",
    "Paw",
    55,
    55,
    "M12 50 C-3 7 28 7 31 28 C29 -5 67 -4 66 28 C83 2 107 24 87 52 Q100 94 50 96 Q0 94 12 50 Z",
    [
      oval(50, 65, 24, 18) +
        oval(23, 37, 8, 9) +
        oval(49, 27, 8, 9) +
        oval(75, 37, 8, 9),
      pink,
    ],
  ),
  part(
    "Limbs",
    "Leg",
    45,
    72,
    "M28 5 H83 V75 Q84 96 44 96 Q-4 95 9 74 L28 61 Z",
  ),
  part("Limbs", "Foot", 58, 34, oval(50, 50, 46, 44), [
    oval(20, 50, 5, 13) + oval(35, 44, 5, 13),
    pink,
  ]),
  part(
    "Limbs",
    "Wing",
    75,
    60,
    "M95 80 Q38 109 25 79 Q-6 72 15 51 Q-4 29 10 6 Q62 18 95 80 Z",
  ),
  part(
    "Extras",
    "Tail",
    84,
    94,
    "M93 94 C-7 97 -15 7 46 6 C102 5 84 67 50 47 C79 23 19 21 36 53 Q45 72 91 70 Z",
  ),
  part(
    "Extras",
    "Bow",
    78,
    45,
    "M50 38 Q3 -28 5 49 Q1 126 50 62 Q99 126 95 49 Q97 -28 50 38 Z",
    [oval(50, 50, 13, 25), gold],
  ),
  part(
    "Extras",
    "Crown",
    70,
    44,
    "M13 90 L4 14 L33 47 L50 4 L67 47 L96 14 L87 90 Z",
    [oval(50, 64, 8, 13), pink],
  ),
  part(
    "Extras",
    "Flower",
    48,
    48,
    "M32 28 C28 -5 72 -5 68 28 C103 11 108 65 76 61 C101 96 51 110 50 77 C45 109 -1 93 24 61 C-8 65 -3 11 32 28 Z",
    [oval(50, 48, 17, 17), gold],
  ),
  part("Extras", "Shine", 38, 42, sparkle),
  part(
    "Extras",
    "Fringe",
    108,
    43,
    "M4 80 Q13 4 53 6 Q89 5 96 76 L67 46 Q61 92 31 91 L37 58 Z",
  ),
];

export function placePart(
  item: (typeof parts)[number],
  start: Point,
  end: Point,
  flip: boolean,
  paint: string,
): Stroke[] {
  const dx = Math.abs(end[0] - start[0]),
    dy = Math.abs(end[1] - start[1]);
  const tap = Math.max(dx, dy) < 5;
  const w = tap ? item.w : Math.max(12, dx),
    h = tap ? item.h : Math.max(12, dy);
  const x = Math.max(
    0,
    Math.min(600 - w, tap ? start[0] - w / 2 : Math.min(start[0], end[0])),
  );
  const y = Math.max(
    0,
    Math.min(400 - h, tap ? start[1] - h / 2 : Math.min(start[1], end[1])),
  );
  return item.layers.map(([d, fill], i) => {
    const open = !d.endsWith("Z");
    let axis = 0,
      cmd = "";
    const path = d.replace(/[MLQCHVZ]|-?[0-9.]+/g, (s: string) => {
      if (/[MLQCHVZ]/.test(s)) {
        cmd = s;
        axis = 0;
        return s;
      }
      const horizontal = cmd === "H" || (cmd !== "V" && axis++ % 2 === 0);
      return String(
        +(
          horizontal
            ? x + ((flip ? 100 - Number(s) : Number(s)) * w) / 100
            : y + (Number(s) * h) / 100
        ).toFixed(2),
      );
    });
    return {
      points: [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ],
      path,
      component: true,
      accent: i > 0,
      open,
      paint: fill ?? (open ? ink : paint),
      color: fill ?? (open ? ink : paint),
      width: open ? 4 : 3,
    };
  });
}
