import { useEffect, useRef, useState } from "react";

import { elements } from "./parts";

const steps = [
  [
    "Draw or pick an element",
    "Sketch with a mouse, stylus, or finger. You can also drag a character, flower, or landscape from Elements.",
  ],
  [
    "Make it your own",
    "Move and rotate pieces, then use Color to change individual details. Try Pixel, Sticker, Sorbet, or Comic in Redesign.",
  ],
  [
    "Take it with you",
    "Download an editable SVG for your website, app, presentation, or animation.",
  ],
];
const questions = [
  [
    "Can I animate my SVG?",
    "Beza exports a static SVG. To animate individual parts on a website, paste the SVG markup into your HTML, give a path or group a class, and apply CSS keyframes to it. You can also import the file into an SVG animation editor.",
  ],
  [
    "Can I build my own character?",
    "Yes. Open Parts to choose a body, eyes, ears, and other details. Drag a part onto the canvas, or tap it and draw to set its size. Use Flip horizontally to mirror it before placing it.",
  ],
  [
    "What happens when I pick a starting point?",
    "Beza adds the element or scene to your current canvas. Drag to move it, use Color to change a detail, or choose Undo to remove the addition.",
  ],
  [
    "What does Beza clean up?",
    "Beza smooths shaky strokes. Snap shapes can straighten lines and tidy up ovals and upright rectangles drawn in one stroke. Redesign adds outlines and uses your chosen color. Close a shape to fill it, or switch to Clean to keep your own ink.",
  ],
  [
    "Can I upload an existing sketch?",
    "Image uploads aren’t available yet. Open the canvas to sketch directly in your browser.",
  ],
  [
    "Can I edit the SVG later?",
    "Yes. The outlines, fills, and shadows are editable SVG paths. Open the SVG in Figma, Illustrator, or Inkscape to adjust the curves, color, and line weight.",
  ],
  [
    "Where are my sketches saved?",
    "Your drawing stays in this tab, even if you close the sketch pad. Download your SVG before refreshing or leaving the page.",
  ],
];

function StepArt({ index }: { index: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 136"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      {index === 0 ? (
        <>
          <path
            className="trace"
            pathLength="1"
            d="M31 103C39 94 70 34 78 54S45 124 65 109S123 34 118 58S82 135 121 98"
          />
          <g className="tool">
            <path
              fill="#ff844b"
              d="M121 98l6-28 56-57q6-6 12 0l9 9q5 5 0 11l-56 57z"
            />
            <path
              fill="#ffa5ce"
              d="M171 25l12-12q6-6 12 0l9 9q5 5 0 11l-12 12z"
            />
            <path fill="#fff9ea" d="M121 98l6-28 21 20z" />
            <path d="M138 79l43-44M124 88l7 6M106 28l-7-13M87 33l-13-8" />
          </g>
        </>
      ) : index === 1 ? (
        <>
          <path strokeWidth="2" d="M31 99L72 18M149 117l40-82" />
          <path
            className="trace"
            pathLength="1"
            strokeWidth="6"
            d="M31 99C72 18 149 117 189 35"
          />
          <g fill="#fff">
            <circle cx="72" cy="18" r="6" />
            <circle cx="149" cy="117" r="6" />
            <rect x="22" y="90" width="18" height="18" />
            <rect x="180" y="26" width="18" height="18" />
          </g>
          <path className="tool" fill="#ffda45" d="M111 66l41 18-18 6-6 18z" />
        </>
      ) : (
        <>
          <g className="tool">
            <path fill="white" d="M69 123V12h60l27 27v84z" />
            <path fill="#ffd843" d="M129 12v27h27z" />
            <rect
              x="53"
              y="61"
              width="115"
              height="44"
              rx="10"
              fill="#ffda45"
            />
            <text
              x="110"
              y="93"
              stroke="none"
              fill="currentColor"
              fontSize="29"
              fontWeight="850"
              textAnchor="middle"
            >
              .SVG
            </text>
          </g>
          <path
            className="trace"
            pathLength="1"
            d="M42 52l-13-9m25-4-6-16m132 46 15-9m-12 24 18 1"
          />
        </>
      )}
    </svg>
  );
}

const bird = elements.find(item => item.name === "Bird")!;
// Keep the rounded shoulder behind the cheek throughout the upstroke.
const flightWing = "M54 60 C53 47 38 48 13 52 Q14 59 23 62 Q19 64 17 64 C26 76 49 80 54 60 Z";
const feathers = [
  ["Gold", "#ffcf49"],
  ["Mint", "#68dfb9"],
  ["Rose", "#ff91bf"],
  ["Lilac", "#b6a1ff"],
];

function ProjectDemo() {
  const [color, setColor] = useState(feathers[0][1]);
  const [play, setPlay] = useState(0);
  return (
    <section id="projects" aria-labelledby="projects-title">
      <div>
        <h2 id="projects-title">Use it in your projects</h2>
        <p>Turn a sketch into an app icon, a website mascot, or an illustration for your slides. SVGs stay sharp at any size, and you can edit individual shapes and colors.</p>
        <p>Beza exports a static SVG. Add CSS to your website to make a wing flap or a character bounce.</p>
      </div>
      <div className="birdDemo">
        <svg viewBox="0 0 320 180" role="img" aria-label="Bird with a customizable body and animated wing">
          <ellipse cx="160" cy="159" rx="61" ry="6" fill="#211c3020"/>
          <g transform="translate(67 16) scale(1.85 1.46)">
            <g key={play} className={play ? "birdFlight" : undefined}>
              {bird.layers.map(([d, fill], i) => (
                <path key={i} d={i === 2 ? flightWing : d} fill={i ? fill : color}
                  className={i === 2 ? "birdWing" : undefined}
                  stroke={i ? "none" : "#211c30"} strokeWidth="3" strokeLinejoin="round"/>
              ))}
            </g>
          </g>
        </svg>
        <div className="birdControls" role="group" aria-label="Customize the bird">
          {feathers.map(([name, value]) => (
            <button key={name} aria-label={name} aria-pressed={color === value}
              style={{ backgroundColor: value }} onClick={() => setColor(value)} />
          ))}
          <button onClick={() => setPlay(n => n + 1)}>▶ Animate</button>
        </div>
      </div>
    </section>
  );
}

export function Guide() {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => {
    if (!list.current || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("seen");
            observer.unobserve(entry.target);
          }
      },
      { threshold: 0.3 },
    );
    for (const item of list.current.children) observer.observe(item);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <section id="how">
        <h2>How it works</h2>
        <ol ref={list}>
          {steps.map(([title, body], i) => (
            <li key={title}>
              <div className="art">
                <span aria-hidden="true">{i + 1}</span>
                <StepArt index={i} />
              </div>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </section>
      <ProjectDemo />
      <section id="faq">
        <h2>
          Questions<span>?</span>
        </h2>
        <div>
          {questions.map(([title, body], i) => (
            <div className="question" key={title}>
              <h3>
                <button
                  aria-expanded={active === i}
                  aria-controls={"answer-" + i}
                  onClick={() => setActive(active === i ? null : i)}
                >
                  {title}
                  <span aria-hidden="true" />
                </button>
              </h3>
              <div
                className="answer"
                id={"answer-" + i}
                aria-hidden={active !== i}
              >
                <div>
                  <p>{body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
