import {
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from "react";
import { clean, raw, redesign, styles, type Stroke } from "./strokes";

import { pixelArt, robot } from "./pixel";
import { Artwork } from "./artwork";
function livePath(points: Stroke["points"]) {
  if (points.length < 3) return raw(points);
  let d = "M" + points[0];
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i],
      [u, v] = points[i + 1];
    d += "Q" + x + "," + y + " " + (x + u) / 2 + "," + (y + v) / 2;
  }
  return d + "L" + points.at(-1);
}
export function SketchPad({
  dialog,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
}) {
  const [soft, setSoft] = useState(true);
  const frame = useRef<number | null>(null);
  const drawing = useRef<SVGSVGElement>(null);
  const pen = useRef<{ id: number; stroke: Stroke } | null>(null);
  const [preview, setPreview] = useState<Stroke | null>(null);
  const [lines, setLines] = useState<Stroke[]>([]);
  const [redo, setRedo] = useState<Stroke[]>([]);
  const [mode, setMode] = useState("Redesign");
  const [style, setStyle] = useState(0);
  const [variation, setVariation] = useState(0);
  const original = mode === "Original";
  const [strength, setStrength] = useState(55);
  const [shapes, setShapes] = useState(true);
  const [color, setColor] = useState("#211c18");
  const [width, setWidth] = useState(4);
  const [saved, setSaved] = useState<{
    mode: string;
    style: number;
    variation: number;
  } | null>(null);
  const example = !!saved;
  const pixel = mode === "Redesign" && styles[style].name === "Pixel";
  const paths = useMemo(() => {
    const strokes = example ? robot() : lines;
    if (mode === "Redesign") {
      const forms = redesign(strokes, strength, shapes, style, variation);
      if (!pixel) return <Artwork forms={forms} />;
      const colors = styles[style].colors;
      const palette = colors.map(
        (_, i) => colors[(i + variation) % colors.length],
      );
      return (
        <g
          transform="scale(5)"
          shapeRendering={soft ? "geometricPrecision" : "crispEdges"}
        >
          {pixelArt(forms, palette, soft).map(([fill, d]) => (
            <path
              key={fill}
              fill={fill}
              stroke={soft ? fill : undefined}
              strokeWidth={soft ? 0.16 : 0}
              d={d}
            />
          ))}
        </g>
      );
    }
    return strokes.map(({ points, color, width }, i) => (
      <path
        key={i}
        d={original ? raw(points) : clean(points, strength, shapes)}
        stroke={color}
        strokeWidth={width}
      />
    ));
  }, [
    soft,
    pixel,
    example,
    lines,
    mode,
    original,
    strength,
    shapes,
    style,
    variation,
  ]);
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
  function update(e: PointerEvent<SVGSVGElement>) {
    const current = pen.current;
    if (!current || current.id !== e.pointerId) return;
    const matrix = e.currentTarget.getScreenCTM()!.inverse();
    const { points } = current.stroke;
    const samples = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const event of [...samples, e.nativeEvent]) {
      const pos = new DOMPoint(event.clientX, event.clientY).matrixTransform(
        matrix,
      );
      const x = Math.max(0, Math.min(600, pos.x)),
        y = Math.max(0, Math.min(400, pos.y));
      const last = points.at(-1);
      if (!last || Math.hypot(last[0] - x, last[1] - y) >= 1)
        points.push([x, y]);
    }
    if (e.type === "pointerup") {
      setLines((prev) => [...prev, current.stroke]);
      setRedo([]);
      cancel();
    } else if (frame.current === null) {
      frame.current = requestAnimationFrame(() => {
        frame.current = null;
        if (pen.current === current)
          setPreview({ ...current.stroke, points: points.slice() });
      });
    }
  }
  function cancel() {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    pen.current = null;
    setPreview(null);
  }
  function undo() {
    if (!lines.length) return;
    setRedo([...redo, lines.at(-1)!]);
    setLines(lines.slice(0, -1));
  }
  function restore() {
    if (!redo.length) return;
    setLines([...lines, redo.at(-1)!]);
    setRedo(redo.slice(0, -1));
  }
  return (
    <dialog
      ref={dialog}
      aria-label="Sketch pad"
      onClose={cancel}
      onKeyDown={(e) => {
        if (
          !example &&
          (e.ctrlKey || e.metaKey) &&
          e.key.toLowerCase() === "z"
        ) {
          e.preventDefault();
          if (e.shiftKey) restore();
          else undo();
        }
      }}
    >
      <div>
        <strong>Sketch pad</strong>
        <div className="modes" role="group" aria-label="Drawing version">
          {["Original", "Clean", "Redesign"].map((label) => (
            <button
              key={label}
              aria-pressed={mode === label}
              onClick={() => setMode(label)}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          className="close"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          &times;
        </button>
      </div>
      <div className="settings">
        {mode === "Redesign" ? (
          <label>
            Style
            <select value={style} onChange={(e) => setStyle(+e.target.value)}>
              {styles.map((s, i) => (
                <option key={s.name} value={i}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label>
            Ink
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            />
          </label>
        )}
        <label>
          Size
          <select
            disabled={example}
            value={width}
            onChange={(e) => setWidth(+e.target.value)}
          >
            {[2, 4, 6, 9, 14].map((n) => (
              <option key={n} value={n}>
                {n} px
              </option>
            ))}
          </select>
        </label>
        <label>
          Smoothing
          <input
            disabled={example}
            type="range"
            min="0"
            max="100"
            value={strength}
            onChange={(e) => {
              if (original) setMode("Clean");
              setStrength(+e.target.value);
            }}
          />
        </label>
        <label>
          <input
            disabled={example}
            type="checkbox"
            checked={shapes}
            onChange={(e) => {
              if (original) setMode("Clean");
              setShapes(e.target.checked);
            }}
          />
          Snap shapes
        </label>
      </div>
      {mode === "Redesign" && (
        <div className="palette">
          {pixel ? (
            <label>
              <input
                type="checkbox"
                checked={soft}
                onChange={(e) => setSoft(e.target.checked)}
              />
              Soft edges
            </label>
          ) : (
            <span>Auto color</span>
          )}
          {styles[style].colors.map((_, i) => (
            <i
              key={i}
              style={{
                background:
                  styles[style].colors[
                    (i + variation) % styles[style].colors.length
                  ],
              }}
            />
          ))}
          <button
            onClick={() =>
              setVariation((v) => (v + 1) % styles[style].colors.length)
            }
          >
            New colors
          </button>
        </div>
      )}
      <svg
        ref={drawing}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 600 400"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        onPointerDown={(e) => {
          if (example || !e.isPrimary || e.button !== 0 || pen.current) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          pen.current = {
            id: e.pointerId,
            stroke: { points: [], color, width },
          };
          update(e);
        }}
        onPointerMove={update}
        onPointerUp={update}
        onLostPointerCapture={(e) => {
          if (pen.current?.id === e.pointerId) cancel();
        }}
      >
        {paths}
        {preview && (
          <path
            d={original ? raw(preview.points) : livePath(preview.points)}
            stroke={preview.color}
            strokeWidth={preview.width}
          />
        )}
      </svg>
      <div className="sampleRow">
        <button
          aria-pressed={example}
          onClick={() => {
            if (saved) {
              setMode(saved.mode);
              setStyle(saved.style);
              setVariation(saved.variation);
              setSaved(null);
            } else {
              setSaved({ mode, style, variation });
              setMode("Redesign");
              setStyle(0);
              setVariation(0);
            }
          }}
        >
          {example ? "Back to drawing" : "Try robot example"}
        </button>
        <small>
          {mode === "Redesign"
            ? example
              ? "Robot preview. Switch styles or download this example."
              : pixel
                ? "Draw closed shapes for pixel fills, highlights, and shadows."
                : "Close a shape to fill it. Open strokes become colorful outlines."
            : original
              ? "Showing your original strokes. Download saves this version."
              : shapes
                ? "Lift your pen to smooth strokes and snap lines, ovals, and rectangles."
                : "Lift your pen to smooth strokes without snapping shapes."}
        </small>
      </div>
      <div className="actions">
        <button disabled={example || !lines.length} onClick={undo}>
          Undo
        </button>
        <button disabled={example || !redo.length} onClick={restore}>
          Redo
        </button>
        <button
          disabled={(!example && !lines.length) || !!preview}
          onClick={download}
        >
          Download SVG
        </button>
      </div>
    </dialog>
  );
}
