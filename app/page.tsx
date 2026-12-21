"use client";

import { useMemo, useRef, useState } from "react";
import { Guide } from "./guide";
import { Ghost } from "./ghost";
import { SketchPad } from "./sketch-pad";
import { Artwork } from "./artwork";
import { elements, placePart } from "./parts";
import { pixelArt } from "./pixel";
import { redesign, rotateStrokes, styles, type Stroke } from "./strokes";

function scene(style: number) {
  const palette = styles[style].colors;
  function piece(name: string, x: number, y: number, size: number, angle: number, tone: number) {
    const item = elements.find(e => e.name === name)!;
    const layers = placePart(item, [x,y], [x + size, y + size * item.h / item.w], false, palette[tone]);
    if (style !== 1) layers[0].paint = layers[0].color = palette[tone];
    layers[0].width = 4;
    return rotateStrokes(layers, layers.map((_, i) => i), angle);
  }
  return [
    ...piece("Bird", 52, 49, 132, -15, 2),
    ...piece("Robot", 386, 30, 163, 12, 0),
    ...piece("Cosmos", 65, 213, 118, -14, 3),
    ...piece("Chow Chow", 170, 94, 246, -7, 1),
    ...piece("Cloud", 407, 262, 148, 10, 2),
  ];
}

function Preview({ lines, styleIndex }: { lines: Stroke[]; styleIndex: number }) {
  const forms = redesign(lines, 55, true, styleIndex, 0);
  return (
    <svg viewBox="0 0 600 400" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
      <path d="M224 87Q188 7 271 41Q303 58 279 68Q254 75 277 38Q308 1 350 45" stroke="#211c30" strokeWidth="3" strokeDasharray="7 8"/>
      <path d="M36 169l5 16 16 5-16 5-5 16-5-16-16-5 16-5z M452 201l6 19 19 6-19 6-6 19-6-19-19-6 19-6z" fill="#ffdb49" stroke="#211c30" strokeWidth="3"/>
      <path d="M542 235l17-13m-10 28 24-5M190 354l-9 19m26-15-2 18" stroke="#fa5023" strokeWidth="7"/>
      {styleIndex === 0 ? (
        <g transform="scale(5)" shapeRendering="crispEdges">
          {pixelArt(forms, false).map(([key, d]) => <path key={key} fill={key.split("|")[1]} d={d}/>)}
        </g>
      ) : <Artwork forms={forms}/>}
    </svg>
  );
}

export default function Home() {
  const dialog = useRef<HTMLDialogElement>(null);
  const starter = useRef<((items: Stroke[], style: number) => void) | null>(null);
  const [styleIndex, setStyleIndex] = useState(1);
  const lines = useMemo(() => scene(styleIndex), [styleIndex]);
  const open = () => dialog.current?.showModal();
  return (
    <>
      <header>
        <a className="brand" href="#">Beza</a>
        <nav>
          <a href="#elements">Elements</a>
          <a href="#how">How it works</a>
          <a href="#faq">FAQ</a>
        </nav>
        <button onClick={open}>Open canvas <span>↗</span></button>
      </header>
      <main>
        <section className="intro">
          <div className="pitch">
            <h1>Sketch it.<br/>Make it yours.</h1>
            <p>Draw freehand or start with a ready-made character. Mix parts, try four styles, and download an editable SVG.</p>
            <button onClick={open}>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 21l1-6L17 2q1-1 2 0l3 3q1 1 0 2L9 20zM14 5l5 5M4 15l5 5" />
              </svg>
              Start sketching
            </button>
          </div>
          <div className="sample">
            <button className="sheet" aria-label="Add this scene to the canvas" onClick={() => starter.current?.(lines, styleIndex)}>
              <Preview lines={lines} styleIndex={styleIndex}/>
              <span>Edit this scene ↗</span>
            </button>
            <div className="finishes" role="group" aria-label="Preview a style">
              {styles.map((s,i) => (
                <button key={s.name} aria-pressed={styleIndex === i} onClick={() => setStyleIndex(i)}>
                  <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" stroke={s.ink} strokeWidth="1.8" fill={s.colors[0]}>
                    <path d={["M3 7h5V3h8v4h5v10h-5v4H8v-4H3Z","M21 12a9 9 0 1 0-9 9q3 0 9-9ZM12 21v-5q0-4 4-4h5","M12 6C5-3-4 11 12 21 28 11 19-3 12 6Z","M2 12l5-2-2-7 7 4 6-5-1 7 6 2-6 4 1 7-6-5-7 4 2-6Z"][i]}/>
                  </svg>
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        </section>
        <section id="elements">
          <h2>Pick a starting point</h2>
          <p>Choose an element to add it to your canvas.</p>
          <div className="shelf">
            {elements.map(item => (
              <button key={item.name} onClick={() => starter.current?.(placePart(item,[300,200],[300,200],false,"#7484ff"),1)}>
                <svg viewBox="-4 -4 108 108" aria-hidden="true" strokeLinejoin="round">
                  <g transform={`translate(50 50) scale(${Math.min(1,item.w/item.h)} ${Math.min(1,item.h/item.w)}) translate(-50 -50)`}>
                    {item.layers.map(([d,fill],i) => <path key={i} d={d} fill={fill} stroke={i ? "none" : "#211c30"} strokeWidth="3"/>)}
                  </g>
                </svg>
                {item.name}
              </button>
            ))}
          </div>
        </section>
        <section id="sketch-to-svg" aria-labelledby="sketch-title">
          <h2 id="sketch-title">From sketch to SVG</h2>
          <p>Draw a rough outline, smooth your strokes with Clean, then add color in Redesign. Download your drawing as an editable SVG.</p>
          <div className="sketchPair">
            <figure>
              <Ghost rough />
              <figcaption>Freehand sketch</figcaption>
            </figure>
            <svg viewBox="0 0 100 60" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 41 Q42 7 93 31 M71 8 L93 31 L64 46" />
            </svg>
            <figure>
              <Ghost />
              <figcaption>Editable SVG</figcaption>
            </figure>
          </div>
          <button onClick={open}>Start sketching <span>↗</span></button>
        </section>
        <Guide />
      </main>
      <footer>
        <div>
          <a className="brand" href="#">Beza</a>
          <a href="#how">How it works</a>
          <a href="#faq">FAQ</a>
          <button onClick={open}>Start sketching ↗</button>
        </div>
        <div><small>© 2026 Beza</small><a href="#">Back to top ↑</a></div>
      </footer>
      <SketchPad dialog={dialog} starter={starter} />
    </>
  );
}
