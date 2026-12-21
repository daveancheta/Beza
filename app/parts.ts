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

const green = "#53bf89", sky = "#69cafa", coral = "#ff805f";
const face: Layer[] = [
  [oval(36, 51, 3, 5) + oval(64, 51, 3, 5), ink],
  ["M43 58 Q50 65 57 58 Q50 72 43 58 Z", ink],
  [oval(26, 59, 6, 3) + oval(74, 59, 6, 3), pink],
];

function flower(name: string, petals: number, color: string) {
  let bloom = "";
  for (let i = 0; i < petals; i++) {
    const angle = i * 2 * Math.PI / petals;
    bloom += oval(50 + 23*Math.cos(angle), 31 + 17*Math.sin(angle), 14, 11);
  }
  return part("Flowers", name, 115, 156,
    "M47 31 H53 V78 Q65 60 89 64 Q84 85 53 85 V97 H47 V79 Q15 79 10 56 Q36 54 47 71 Z",
    [bloom, color], [oval(50,31,16,12), gold],
    [oval(45,30,2,3) + oval(55,30,2,3), ink],
    ["M45 35 Q50 38 55 35 Q50 42 45 35 Z", ink]);
}

export const elements = [
  part("Friends", "Robot", 152, 164,
    "M48 17 V10 Q40 2 50 2 Q60 2 52 10 V17 H78 Q90 17 90 28 V46 Q90 56 77 56 H72 V62 H85 V80 H76 V69 H72 V88 H67 V97 H54 V88 H46 V97 H33 V88 H28 V69 H24 V80 H15 V62 H28 V56 H23 Q10 56 10 46 V28 Q10 17 22 17 Z",
    ["M27 23 H73 Q83 23 83 33 V40 Q83 50 73 50 H27 Q17 50 17 40 V33 Q17 23 27 23 Z", ink],
    [oval(34,35,4,6)+oval(66,35,4,6), "#97fff0"],
    ["M43 40 Q50 45 57 40 Q50 51 43 40 Z", white],
    ["M34 61 H66 V82 H34 Z", ink], ["M50 79 L39 69 Q39 62 50 67 Q61 62 61 69 Z", coral]),
  part("Friends", "Bird", 166, 132,
    "M16 56 L2 34 L25 43 Q26 4 61 5 Q88 6 88 42 Q92 91 49 92 Q21 92 16 68 L3 73 Z",
    ["M85 34 L100 44 L85 51 Z", gold],
    ["M19 52 Q54 29 65 62 Q53 95 19 52 Z", sky],
    [oval(69,32,6,8), ink], [oval(71,29,2,3), white], [oval(65,47,7,4), pink]),
  part("Friends", "Kitten", 152, 138,
    "M10 44 L12 6 L37 24 Q50 20 63 24 L88 6 L90 44 Q109 94 50 94 Q-9 94 10 44 Z",
    ["M17 18 L30 28 L17 34 Z M83 18 L70 28 L83 34 Z", pink],
    [oval(50,63,19,14),white], ...face),
  part("Friends", "Bunny", 128, 178,
    "M22 39 C-8 -8 38 -12 43 34 H57 C62 -12 108 -8 78 39 C110 51 104 95 50 95 C-4 95 -10 51 22 39 Z",
    [oval(29,21,6,13)+oval(71,21,6,13),pink],
    [oval(50,66,27,16),white], ...face),
  part("Friends", "Bear", 146, 136,
    "M14 36 C-12 14 23 -8 34 19 Q50 14 66 19 C77 -8 112 14 86 36 Q114 94 50 94 Q-14 94 14 36 Z",
    [oval(50,64,19,15),white], ...face, [oval(50,56,5,3),ink]),
  part("Friends", "Chow Chow", 164, 156,
    "M15 27 Q12 4 20 4 Q27 4 34 14 Q41 8 46 11 Q54 5 66 14 Q73 4 80 4 Q88 4 85 27 Q97 32 94 43 Q103 53 94 62 Q98 74 85 78 Q82 90 68 89 Q60 99 50 95 Q40 99 32 89 Q18 90 15 78 Q2 74 6 62 Q-3 53 6 43 Q3 32 15 27 Z",
    ["M20 26 Q17 5 30 18 Z M80 26 Q83 5 70 18 Z", "#873e25"],
    ["M20 49 Q16 28 36 29 Q50 19 64 29 Q84 28 80 49 Q90 63 74 71 Q67 83 50 79 Q33 83 26 71 Q10 63 20 49 Z", "#ffb65c"],
    ["M26 44 Q33 36 41 46 Q31 42 26 44 Z M74 44 Q67 36 59 46 Q69 42 74 44 Z", "#a34e25"],
    [oval(34, 48, 4, 4) + oval(66, 48, 4, 4), ink],
    [oval(50, 64, 23, 16), "#ffe0a2"],
    ["M43 72 Q50 69 57 72 V78 C57 88 43 88 43 78 Z", "#514578"],
    ["M40 56 C38 49 62 49 60 56 Q58 62 50 62 Q42 62 40 56 Z M35 66 Q42 73 50 67 Q58 73 65 66 Q61 77 50 71 Q39 77 35 66 Z", ink]),
  part("Friends", "Fish", 154, 106,
    "M24 37 Q52 -10 96 46 Q99 50 96 54 Q52 110 24 63 L3 88 L8 50 L3 12 Z",
    ["M27 35 Q39 50 27 65 Q56 49 27 35 Z", coral],
    [oval(73,41,6,9),ink],[oval(75,38,2,3),white],[oval(68,58,7,4),pink]),
  flower("Daisy", 8, "#cfc5ff"),
  flower("Cosmos", 5, pink),
  part("Flowers", "Tulip", 110, 160,
    "M47 49 H53 V82 Q60 62 90 55 Q85 92 50 97 Q15 92 10 55 Q40 62 47 82 Z",
    ["M12 6 L34 19 L50 2 L66 19 L88 6 Q95 54 50 58 Q5 54 12 6 Z",coral],
    ["M12 6 Q14 50 50 58 Q28 34 12 6 Z",pink]),
  part("Nature", "Tree", 148, 176,
    "M40 59 H60 L66 97 H34 Z",
    ["M49 70 C-8 87 -3 40 16 35 C10 17 28 12 34 16 C41 -4 72 2 72 22 C94 18 97 37 91 42 C110 64 83 81 49 70 Z",green],
    [oval(33,38,6,5)+oval(67,51,6,5),coral]),
  part("Nature", "Sun", 144, 144,
    "M50 1 L61 19 L79 9 L80 29 L99 32 L86 50 L99 68 L80 71 L79 91 L61 81 L50 99 L39 81 L21 91 L20 71 L1 68 L14 50 L1 32 L20 29 L21 9 L39 19 Z",
    [oval(50,50,33,33),gold], ...face),
  part("Nature", "Cloud", 172, 103,
    "M23 89 C-4 89 -5 44 15 41 C13 15 31 6 42 21 C60 -9 81 13 81 39 C104 36 105 89 79 89 Z",
    ...face),
  part("Nature", "Mountain", 190, 130,
    "M2 92 L34 20 L45 44 L63 5 L98 92 Z",
    ["M45 44 L63 5 L79 45 L65 36 L58 51 L53 38 Z M24 43 L34 20 L43 41 L34 35 Z",white],
    ["M2 92 Q30 58 62 80 Q80 63 98 92 Z",green]),
].map(item => ({
  ...item,
  layers: item.layers.map(([d, fill], i): Layer => [d, i ? fill : ({
    Bird: gold, Kitten: "#ffac58", Bunny: "#ffe3ee", Bear: "#d99060",
    "Chow Chow": "#df762d", Fish: sky, Tree: "#995b45", Sun: coral, Cloud: "#c9ecff", Mountain: "#8991e5",
  } as Record<string, string>)[item.name] ?? (item.group === "Flowers" ? green : "#7484ff")]),
}));
