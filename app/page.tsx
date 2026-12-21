"use client";
import { useRef } from "react";
import { Guide } from "./guide";
import { Ghost } from "./ghost";

import { SketchPad } from "./sketch-pad";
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
        <Guide />
      </main>
      <footer>
        <div>
          <a className="brand" href="#">
            Beza
          </a>
          <a href="#how">How it works</a>
          <a href="#faq">FAQ</a>
          <button onClick={open}>
            <Pencil />
            Start sketching
          </button>
        </div>
        <div>
          <small>© 2026 Beza</small>
          <a href="#">Back to top ↑</a>
        </div>
      </footer>
      <SketchPad dialog={dialog} />
    </>
  );
}
