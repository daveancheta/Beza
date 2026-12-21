import {
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from "react";
import { clean, raw, type Point } from "./strokes";

type Stroke = { points: Point[]; color: string; width: number };
export function SketchPad({
  dialog,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
}) {
  const drawing = useRef<SVGSVGElement>(null);
  const pen = useRef<{ id: number; stroke: Stroke } | null>(null);
  const [preview, setPreview] = useState<Stroke | null>(null);
  const [lines, setLines] = useState<Stroke[]>([]);
  const [redo, setRedo] = useState<Stroke[]>([]);
  const [original, setOriginal] = useState(false);
  const [strength, setStrength] = useState(55);
  const [shapes, setShapes] = useState(true);
  const [color, setColor] = useState("#211c18");
  const [width, setWidth] = useState(4);
  const paths = useMemo(
    () =>
      lines.map(({ points, color, width }, i) => (
        <path
          key={i}
          d={original ? raw(points) : clean(points, strength, shapes)}
          stroke={color}
          strokeWidth={width}
        />
      )),
    [lines, original, strength, shapes],
  );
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
    } else setPreview({ ...current.stroke, points: points.slice() });
  }
  function cancel() {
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
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
          e.preventDefault();
          if (e.shiftKey) restore();
          else undo();
        }
      }}
    >
      <div>
        <strong>Sketch pad</strong>
        <div className="modes">
          {["Original", "Clean"].map((label, i) => (
            <button
              key={label}
              aria-pressed={original === (i === 0)}
              onClick={() => setOriginal(i === 0)}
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
          ×
        </button>
      </div>
      <div className="settings">
        <label>
          Ink
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
        </label>
        <label>
          Size
          <select value={width} onChange={(e) => setWidth(+e.target.value)}>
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
            type="range"
            min="0"
            max="100"
            value={strength}
            onChange={(e) => {
              setOriginal(false);
              setStrength(+e.target.value);
            }}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={shapes}
            onChange={(e) => {
              setOriginal(false);
              setShapes(e.target.checked);
            }}
          />
          Snap shapes
        </label>
      </div>
      <svg
        ref={drawing}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 600 400"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0 || pen.current) return;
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
            d={raw(preview.points)}
            stroke={preview.color}
            strokeWidth={preview.width}
          />
        )}
      </svg>
      <small>
        {original
          ? "Showing your original strokes. Download saves this version."
          : shapes
            ? "Lift your pen to smooth strokes and snap lines, ovals, and rectangles."
            : "Lift your pen to smooth strokes without snapping shapes."}
      </small>
      <div className="actions">
        <button disabled={!lines.length} onClick={undo}>
          Undo
        </button>
        <button disabled={!redo.length} onClick={restore}>
          Redo
        </button>
        <button disabled={!lines.length || !!preview} onClick={download}>
          Download SVG
        </button>
      </div>
    </dialog>
  );
}
