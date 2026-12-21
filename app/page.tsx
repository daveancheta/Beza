"use client";
import { useRef, useState } from "react";
import { Ghost } from "./ghost";

type Point = [number, number];
function smooth(points: Point[]) {
  let path = "M" + points[0];
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1],
      [a, b] = points[i];
    path += " Q" + x + " " + y + " " + (x + a) / 2 + " " + (y + b) / 2;
  }
  return path + " L" + points.at(-1) + " l.01 0";
}

function Pencil() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 21l1-6L17 2q1-1 2 0l3 3q1 1 0 2L9 20zM14 5l5 5M4 15l5 5" />
    </svg>
  );
}

export default function Home() {
  const dialog = useRef<HTMLDialogElement>(null);
  const drawing = useRef<SVGSVGElement>(null);
  const [lines, setLines] = useState<Point[][]>([]);
  function download() {
    const file = new Blob([drawing.current!.outerHTML], {
      type: "image/svg+xml",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "beza.svg";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  function draw(e: React.PointerEvent<SVGSVGElement>, start = false) {
    const svg = e.currentTarget;
    if (!e.isPrimary || (!start && !svg.hasPointerCapture(e.pointerId))) return;
    if (start) svg.setPointerCapture(e.pointerId);
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.getScreenCTM()!.inverse(),
    );
    setLines((prev) => {
      const last = prev.at(-1);
      if (start || !last) return [...prev, [[x, y]]];
      const [a, b] = last.at(-1)!;
      if (Math.hypot(a - x, b - y) < 5) return prev;
      return [...prev.slice(0, -1), [...last, [x, y]]];
    });
  }
  const open = () => dialog.current?.showModal();
  return (
    <>
      <header>
        <a className="brand" href="#">
          Beza
        </a>
        <nav>
          <a href="#how">How it works</a>
          <a href="#faq">FAQ</a>
        </nav>
        <button onClick={open}>
          Open canvas <span>↗</span>
        </button>
      </header>
      <main>
        <section className="intro">
          <svg className="star" viewBox="0 0 140 140" aria-hidden="true">
            <path
              fill="#ffda38"
              d="M62 18Q70 -1 78 18L91 47L124 49Q141 50 128 63L103 85L110 118Q113 135 98 126L70 108L41 126Q26 135 30 117L37 85L11 62Q-1 50 17 49L49 47Z"
            />
            <path strokeWidth="7" d="M58 61v9m24-9v9" />
            <path d="M54 81Q70 101 86 81" />
          </svg>
          <svg className="flower" viewBox="0 0 140 140" aria-hidden="true">
            <path
              fill="#ff9ecb"
              d="M49 32C48 -3 92 -3 91 32C120 7 149 50 112 65C151 72 134 119 100 99C117 137 67 150 66 111C49 148 7 120 34 94C-3 107 -8 58 29 61C-4 40 30 4 49 32Z"
            />
            <circle cx="69" cy="68" r="32" fill="#ffde49" />
            <path strokeWidth="6" d="M59 57v8m20-8v8" />
            <path d="M55 75Q69 92 83 75" />
          </svg>
          <svg className="spring" viewBox="0 0 160 94" aria-hidden="true">
            <path d="M5 34C50 119 124 47 89 30C58 15 54 100 153 55" />
          </svg>
          <svg className="rays" viewBox="0 0 100 90" aria-hidden="true">
            <path d="M13 55L27 10M38 64L75 23M51 80L91 69" />
          </svg>
          <h1>
            Rough sketches.
            <br />
            <em>Clean SVGs.</em>
          </h1>
          <p>
            Draw by hand, smooth out the wobbles, and export
            <br className="desktop" /> your sketch as an editable SVG.
          </p>
          <button onClick={open}>
            <Pencil />
            Start sketching
          </button>
        </section>
        <section
          className="comparison"
          aria-label="Illustrated example of a ghost before and after cleanup"
        >
          <figure>
            <figcaption>
              <Pencil /> Sketch
            </figcaption>
            <Ghost rough />
          </figure>
          <svg className="arrow" viewBox="0 0 120 60" aria-hidden="true">
            <path d="M6 38Q55 6 111 32M87 10L113 33L82 47" />
          </svg>
          <figure>
            <figcaption>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                stroke="currentColor"
                fill="none"
                strokeWidth="1.8"
              >
                <path d="M3 18Q12 -5 21 18M3 6H21" />
                <path
                  fill="white"
                  d="M10 4h4v4h-4zM1 16h4v4H1zM19 16h4v4h-4z"
                />
              </svg>
              Clean SVG
            </figcaption>
            <Ghost />
          </figure>
        </section>
        <section id="how">
          <h2>How it works</h2>
          <ol>
            <li>Sketch with your mouse, stylus, or finger.</li>
            <li>Beza smooths each stroke as you draw.</li>
            <li>Download your SVG and edit it in your favorite vector app.</li>
          </ol>
        </section>
        <section id="faq">
          <h2>FAQ</h2>
          <details>
            <summary>What does Beza clean up?</summary>Beza softens small
            jitters in your lines. The ghost shows an illustrated example of a
            finished design. The sketch pad exports single-color strokes and
            leaves coloring to you.
          </details>
          <details>
            <summary>Can I upload an existing sketch?</summary>For now, you can
            draw directly on the canvas. Image uploads aren’t supported yet.
          </details>
          <details>
            <summary>Where are my sketches saved?</summary>Your sketch stays in
            this tab. Download the SVG before refreshing or leaving the page.
          </details>
        </section>
      </main>
      <dialog ref={dialog} aria-label="Sketch pad">
        <div>
          <strong>Sketch pad</strong>
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            ×
          </button>
        </div>
        <svg
          ref={drawing}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 600 400"
          onPointerDown={(e) => draw(e, true)}
          onPointerMove={(e) => draw(e)}
        >
          {lines.map((line, i) => (
            <path
              key={i}
              d={smooth(line)}
              stroke="#151519"
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>
        <div>
          <button
            disabled={!lines.length}
            onClick={() => setLines(lines.slice(0, -1))}
          >
            Undo
          </button>
          <button disabled={!lines.length} onClick={download}>
            Download SVG
          </button>
        </div>
      </dialog>
    </>
  );
}
