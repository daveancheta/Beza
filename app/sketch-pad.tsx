import {
  useLayoutEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from "react";
import {
  partColor,
  moveTargets,
  translateStrokes,
  rotationCenter,
  rotateStrokes,
  type Point,
  clean,
  raw,
  redesign,
  styles,
  type Stroke,
} from "./strokes";

import { pixelArt, robot } from "./pixel";
import { presets, shapeGeometry, type Preset } from "./shapes";
import { elements, parts, placePart } from "./parts";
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
type History = { past: Stroke[][]; lines: Stroke[]; future: Stroke[][] };
export function SketchPad({
  dialog,
  starter,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
  starter: RefObject<((items: Stroke[], style: number) => void) | null>;
}) {
  const [preset, setPreset] = useState<Preset | null>(null);
  const [stamp, setStamp] = useState<(typeof parts)[number] | null>(null);
  const [group, setGroup] = useState("Body");
  const [library, setLibrary] = useState(false);
  const [ready, setReady] = useState(false);
  const catalog = ready ? elements : parts;
  const pickup = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const [draggingItem, setDraggingItem] = useState(false);
  const [flip, setFlip] = useState(false);
  const [layers, setLayers] = useState<Stroke[]>([]);
  const [menu, setMenu] = useState(false);
  const [panel, setPanel] = useState(true);
  const [dots, setDots] = useState(true);
  const [zoom, setZoom] = useState(100);
  const [moving, setMoving] = useState<false | "Move" | "Rotate">(false);
  const rotating = moving === "Rotate";
  const [angle, setAngle] = useState(0);
  const [moveAll, setMoveAll] = useState(false);
  const [floating, setFloating] = useState<Stroke[] | null>(null);
  const motion = useRef<{
    id: number;
    start: DOMPoint;
    ids: number[];
    source: Stroke[];
    pivot?: Point;
  } | null>(null);
  const [pan, setPan] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const lastZoom = useRef(zoom);
  useLayoutEffect(() => {
    const v = viewport.current;
    const ratio = zoom / lastZoom.current;
    lastZoom.current = zoom;
    if (!v || !dialog.current?.open) return;
    const x =
      v.scrollWidth > v.clientWidth
        ? (v.scrollLeft + v.clientWidth / 2) * ratio - v.clientWidth / 2
        : 0;
    const y =
      v.scrollHeight > v.clientHeight
        ? (v.scrollTop + v.clientHeight / 2) * ratio - v.clientHeight / 2
        : 0;
    v.scrollTo(x, y);
  }, [zoom, dialog]);
  const [soft, setSoft] = useState(true);
  const frame = useRef<number | null>(null);
  const drawing = useRef<SVGSVGElement>(null);
  const pen = useRef<{ id: number; stroke: Stroke } | null>(null);
  const [preview, setPreview] = useState<Stroke | null>(null);
  const [drawingHistory, setDrawingHistory] = useState<History>({
    past: [],
    lines: [],
    future: [],
  });
  const [robotHistory, setRobotHistory] = useState<History>(() => ({
    past: [],
    lines: robot(),
    future: [],
  }));
  const [selecting, setSelecting] = useState(false);
  const [selected, select] = useState<number | null>(null);
  const [paint, setPaint] = useState("#7484ff");
  const [mode, setMode] = useState("Redesign");
  const [style, setStyle] = useState(0);

  const original = mode === "Original";
  const [strength, setStrength] = useState(55);
  const [shapes, setShapes] = useState(true);
  const [color, setColor] = useState("#211c18");
  const [width, setWidth] = useState(4);
  const [saved, setSaved] = useState<{
    mode: string;
    style: number;
  } | null>(null);
  const example = !!saved;
  useImperativeHandle(starter, () => (items, index) => {
    setDrawingHistory(({ past, lines }) => ({
      past: [...past, lines], lines: [...lines, ...items], future: [],
    }));
    setSaved(null);
    select(null);
    setSelecting(false);
    setPan(false);
    setPreset(null);
    setStamp(null);
    setMoving("Move");
    setMoveAll(false);
    setZoom(100);
    setMode("Redesign");
    setStyle(index);
    if (index === 0) setSoft(false);
    dialog.current?.showModal();
  }, [dialog]);
  const { past, lines, future } = example ? robotHistory : drawingHistory;
  const setHistory = example ? setRobotHistory : setDrawingHistory;
  const part = selected === null ? undefined : lines[selected];
  const redesigning = mode === "Redesign";
  const tone = part?.tone;
  const chosen = redesigning
    ? (part?.paint ?? partColor(style, tone, paint))
    : (part?.color ?? color);
  function commit(next: Stroke[]) {
    setHistory({ past: [...past, lines], lines: next, future: [] });
  }
  function recolor(value: string) {
    if (!part) {
      if (redesigning) setPaint(value);
      else setColor(value);
      return;
    }
    if (chosen === value) return;
    commit(
      lines.map((line, i) =>
        i === selected
          ? { ...line, ...(redesigning ? { paint: value } : { color: value }) }
          : line,
      ),
    );
  }
  const pixel = mode === "Redesign" && styles[style].name === "Pixel";
  const paths = useMemo(() => {
    const strokes = floating ?? lines;
    if (mode === "Redesign") {
      const forms = redesign(strokes, strength, shapes, style, 0);
      if (!pixel) return <Artwork forms={forms} />;

      return (
        <g
          transform="scale(5)"
          shapeRendering={soft ? "geometricPrecision" : "crispEdges"}
        >
          {pixelArt(forms, soft).map(([key, d]) => {
            const [id, fill] = key.split("|");
            return (
              <path
                key={key}
                data-part={id}
                fill={fill}
                stroke={soft ? fill : undefined}
                strokeWidth={soft ? 0.16 : 0}
                d={d}
              />
            );
          })}
        </g>
      );
    }
    return strokes.map(
      ({ points, color, width, path, component, open, accent }, i) => (
        <path
          key={i}
          data-part={i}
          data-solid={path && !open ? "true" : undefined}
          d={path ?? (original ? raw(points) : clean(points, strength, shapes))}
          fill={component && !open ? color : "none"}
          stroke={accent ? "none" : component && !open ? "#211c30" : color}
          strokeWidth={width}
        />
      ),
    );
  }, [floating, soft, pixel, lines, mode, original, strength, shapes, style]);
  useLayoutEffect(() => {
    drawing.current
      ?.querySelectorAll("[data-part]")
      .forEach((node) =>
        node.toggleAttribute(
          "data-picked",
          node.getAttribute("data-part") === String(selected),
        ),
      );
  }, [selected, paths]);
  function download() {
    const svg = drawing.current!.cloneNode(true) as SVGSVGElement;
    svg.querySelectorAll("[data-part]").forEach((node) => {
      node.removeAttribute("data-picked");
      node.removeAttribute("data-solid");
      node.removeAttribute("data-part");
    });
    const file = new Blob([svg.outerHTML], {
      type: "image/svg+xml",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "beza.svg";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  function turnSelection(degrees: number) {
    const ids = moveAll
      ? lines.map((_, i) => i)
      : selected === null
        ? []
        : moveTargets(lines, selected, redesigning);
    if (ids.length) commit(rotateStrokes(lines, ids, degrees));
  }
  function update(e: PointerEvent<SVGSVGElement>) {
    const active = motion.current;
    if (active) {
      if (active.id !== e.pointerId) return;
      const pos = new DOMPoint(e.clientX, e.clientY).matrixTransform(
        e.currentTarget.getScreenCTM()!.inverse(),
      );
      const dx = pos.x - active.start.x,
        dy = pos.y - active.start.y;
      let next = active.source;
      if (active.pivot) {
        const [cx, cy] = active.pivot;
        const a = Math.atan2(active.start.y - cy, active.start.x - cx);
        const b = Math.atan2(pos.y - cy, pos.x - cx);
        const step = e.shiftKey ? 15 : 1;
        const delta =
          Math.hypot(active.start.x - cx, active.start.y - cy) < 5
            ? dx
            : ((b - a) * 180) / Math.PI;
        const degrees =
          Math.hypot(dx, dy) < 1 ? 0 : Math.round(delta / step) * step;
        setAngle(degrees);
        next = rotateStrokes(active.source, active.ids, degrees, active.pivot);
      } else if (Math.hypot(dx, dy) >= 1)
        next = translateStrokes(active.source, active.ids, dx, dy);
      if (e.type === "pointerup") {
        if (next !== active.source && active.source === lines) commit(next);
        cancel();
      } else {
        if (frame.current !== null) cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() => {
          frame.current = null;
          if (motion.current === active) setFloating(next);
        });
      }
      return;
    }
    const current = pen.current;
    if (!current || current.id !== e.pointerId) return;
    const matrix = e.currentTarget.getScreenCTM()!.inverse();
    const { points } = current.stroke;
    if (preset || stamp) {
      const pos = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix);
      const end: Stroke["points"][number] = [
        Math.max(0, Math.min(600, pos.x)),
        Math.max(0, Math.min(400, pos.y)),
      ];
      if (!points.length) points.push(end);
      if (stamp) {
        const placed = placePart(stamp, points[0], end, flip, paint);
        if (e.type === "pointerup") {
          commit([...lines, ...placed]);
          cancel();
        } else setLayers(placed);
        return;
      }
      if (!preset) return;
      const shape = {
        ...current.stroke,
        ...shapeGeometry(preset, points[0], end),
      };
      if (e.type === "pointerup") {
        commit([...lines, shape]);
        cancel();
      } else setPreview(shape);
      return;
    }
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
      commit([...lines, current.stroke]);
      cancel();
    } else if (frame.current === null) {
      frame.current = requestAnimationFrame(() => {
        frame.current = null;
        if (pen.current === current)
          setPreview({ ...current.stroke, points: points.slice() });
      });
    }
  }
  function chooseItem(item: (typeof parts)[number]) {
    setPan(false);
    select(null);
    setSelecting(false);
    setMoving(false);
    setPreset(null);
    setStamp(item);
    setMenu(false);
  }

  function dragItem(e: PointerEvent<HTMLButtonElement>, item: (typeof parts)[number]) {
    const start = pickup.current;
    const svg = drawing.current;
    if (!start || start.id !== e.pointerId || !svg) return;
    const finish = e.type === "pointerup";
    if (finish) pickup.current = null;
    if (!start.moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 6) return;
    start.moved = true;
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    const rect = viewport.current!.getBoundingClientRect();
    const inside = x >= 0 && x <= 600 && y >= 0 && y <= 400 &&
      e.clientX >= rect.left && e.clientX <= rect.right &&
      e.clientY >= rect.top && e.clientY <= rect.bottom;
    const placed = inside ? placePart(item, [x,y], [x,y], flip, paint) : [];
    setDraggingItem(!finish);
    setLayers(finish ? [] : placed);
    if (finish) {
      setMenu(false);
      if (inside) {
        chooseItem(item);
        setStamp(null);
        setMoveAll(false);
        setMoving("Move");
        commit([...lines, ...placed]);
      }
    }
  }
  function cancel() {
    pickup.current = null;
    setDraggingItem(false);
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    motion.current = null;
    setAngle(0);
    setFloating(null);
    pen.current = null;
    setPreview(null);
    setLayers([]);
  }
  function undo() {
    if (!past.length) return;
    select(null);
    setHistory({
      past: past.slice(0, -1),
      lines: past.at(-1)!,
      future: [...future, lines],
    });
  }
  function restore() {
    if (!future.length) return;
    select(null);
    setHistory({
      past: [...past, lines],
      lines: future.at(-1)!,
      future: future.slice(0, -1),
    });
  }
  return (
    <dialog
      ref={dialog}
      className="studio"
      aria-label="Sketch pad"
      onClose={() => {
        cancel();
        setMenu(false);
      }}
      onCancel={(e) => {
        if (menu || preset || stamp || moving) {
          e.preventDefault();
          cancel();
          if (menu) setMenu(false);
          else {
            setMoving(false);
            setPreset(null);
            setStamp(null);
          }
        }
      }}
      onToggle={(e) => {
        if (e.currentTarget.open)
          setPanel(!window.matchMedia("(max-width: 800px)").matches);
      }}
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
          e.preventDefault();
          if (e.shiftKey) restore();
          else undo();
        }
      }}
    >
      <div className="studioHead">
        <button
          className="homeLink"
          aria-label="Back to Beza"
          onClick={() => dialog.current?.close()}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M14 5l-7 7 7 7" />
          </svg>
          <span className="brand">Beza</span>
        </button>
        <div className="modes" role="group" aria-label="Drawing version">
          {["Original", "Clean", "Redesign"].map((label) => (
            <button
              key={label}
              aria-pressed={mode === label}
              onClick={() => {
                select(null);
                setMode(label);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          className="export"
          disabled={
            (!example && !lines.length) ||
            !!floating ||
            !!preview ||
            layers.length > 0
          }
          onClick={download}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
          </svg>
          Download SVG
        </button>
      </div>
      <div className="desk" data-panel={panel}>
        <section className="workarea" aria-label="Canvas">
          <div
            className="tools"
            onClickCapture={(e) => {
              if (
                menu &&
                !(e.target as Element).closest(
                  "#shapeMenu,[aria-controls=shapeMenu]",
                )
              )
                setMenu(false);
            }}
          >
            <button
              disabled={!past.length}
              aria-label="Undo"
              title="Undo"
              onClick={undo}
            >
              ↶
            </button>
            <button
              disabled={!future.length}
              aria-label="Redo"
              title="Redo"
              onClick={restore}
            >
              ↷
            </button>
            <button
              disabled={
                example ||
                !lines.length ||
                !!floating ||
                !!preview ||
                layers.length > 0
              }
              title="Clear canvas (undo available)"
              onClick={() => {
                cancel();
                select(null);
                setSelecting(false);
                setPan(false);
                commit([]);
              }}
            >
              Clear
            </button>
            <button
              disabled={example}
              aria-expanded={menu && !library}
              aria-controls="shapeMenu"
              aria-pressed={!!preset}
              onClick={() => {
                setLibrary(false);
                setMenu(!menu || library);
              }}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="11" height="11" rx="2" />
                <circle cx="15" cy="15" r="6" fill="white" />
              </svg>
              {preset ?? "Shapes"} ▾
            </button>
            <button
              disabled={example}
              aria-expanded={menu && library && ready}
              aria-controls="shapeMenu"
              onClick={() => {
                setReady(true);
                setGroup("Friends");
                setLibrary(true);
                setMenu(!menu || !library || !ready);
              }}
            >
              {stamp && elements.includes(stamp) ? stamp.name : "Elements"} ▾
            </button>
            <button
              disabled={example}
              aria-expanded={menu && library && !ready}
              aria-controls="shapeMenu"
              aria-pressed={!!stamp && parts.includes(stamp)}
              onClick={() => {
                setReady(false);
                setGroup("Body");
                setLibrary(true);
                setMenu(!menu || !library || ready);
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M8 9v2m8-2v2m-8 3q4 5 8 0" strokeLinecap="round" />
              </svg>
              {stamp && parts.includes(stamp) ? stamp.name : "Parts"} ▾
            </button>
            {menu && library && (
              <div
                id="shapeMenu"
                className="partsMenu"
                role="group"
                aria-label={ready ? "Ready-made elements" : "Character parts"}
                style={{ opacity: draggingItem ? 0 : 1 }}
              >
                <small className="dropHint">Drag onto the canvas or tap, then draw to size.</small>
                <div className="partTabs">
                  {[...new Set(catalog.map((item) => item.group))].map((name) => (
                    <button
                      key={name}
                      aria-pressed={name === group}
                      onClick={() => setGroup(name)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                {catalog
                  .filter((item) => item.group === group)
                  .map((item) => (
                    <button
                      key={item.name}
                      aria-pressed={stamp === item}
                      style={{ touchAction: "none" }}
                      onPointerDown={(e) => {
                        if (!e.isPrimary || e.button !== 0) return;
                        e.currentTarget.setPointerCapture(e.pointerId);
                        pickup.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
                      }}
                      onPointerMove={(e) => dragItem(e, item)}
                      onPointerUp={(e) => dragItem(e, item)}
                      onLostPointerCapture={(e) => {
                        if (pickup.current?.id === e.pointerId) cancel();
                      }}
                      onClick={() => chooseItem(item)}
                    >
                      <svg
                        viewBox="-6 -6 112 112"
                        width="54"
                        height="46"
                        aria-hidden="true"
                      >
                        <g
                          transform={
                            "translate(50 50) scale(" +
                            (flip ? -1 : 1) * Math.min(1, item.w / item.h) +
                            " " +
                            Math.min(1, item.h / item.w) +
                            ") translate(-50 -50)"
                          }
                          strokeLinejoin="round"
                          strokeLinecap="round"
                        >
                          {item.layers.map(([d, fill], i) => (
                            <path
                              key={i}
                              d={d}
                              fill={!d.endsWith("Z") ? "none" : (fill ?? paint)}
                              stroke={i ? "none" : "#211c30"}
                              strokeWidth={d.endsWith("Z") ? 5 : 9}
                            />
                          ))}
                        </g>
                      </svg>
                      {item.name}
                    </button>
                  ))}
                <button
                  className="freehand"
                  aria-pressed={flip}
                  onClick={() => setFlip(!flip)}
                >
                  Flip horizontally {flip ? "✓" : ""}
                </button>
              </div>
            )}
            {menu && !library && (
              <div id="shapeMenu" role="group" aria-label="Choose a shape">
                {presets.map((kind) => (
                  <button
                    key={kind}
                    aria-pressed={kind === preset}
                    onClick={() => {
                      setPan(false);
                      select(null);
                      setSelecting(false);
                      setStamp(null);
                      setMoving(false);
                      setPreset(kind);
                      setMenu(false);
                    }}
                  >
                    <svg
                      viewBox="-2 -2 28 28"
                      width="27"
                      height="27"
                      aria-hidden="true"
                    >
                      <path
                        d={
                          shapeGeometry(
                            kind,
                            [0, 0],
                            [
                              24,
                              kind === "Oval" || kind === "Rectangle" ? 16 : 24,
                            ],
                          ).path
                        }
                        transform={
                          kind === "Oval" || kind === "Rectangle"
                            ? "translate(0 4)"
                            : undefined
                        }
                        fill={paint}
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {kind}
                  </button>
                ))}
                <button
                  className="freehand"
                  onClick={() => {
                    setMoving(false);
                    setPreset(null);
                    setStamp(null);
                    setMenu(false);
                    setPan(false);
                    setSelecting(false);
                    select(null);
                  }}
                >
                  Freehand pencil
                </button>
              </div>
            )}
            {(["Move", "Rotate"] as const).map((tool) => (
              <button
                key={tool}
                aria-pressed={moving === tool}
                title={
                  tool === "Rotate"
                    ? "Drag around the center. Hold Shift to snap to 15°"
                    : "Drag a part or the whole drawing"
                }
                onClick={() => {
                  setPreset(null);
                  setStamp(null);
                  setPan(false);
                  setSelecting(false);
                  select(null);
                  setMoveAll(false);
                  setMoving(moving === tool ? false : tool);
                }}
              >
                {" "}
                {tool}
              </button>
            ))}
            <button
              aria-pressed={selecting}
              onClick={() => {
                setPan(false);
                select(null);
                setMoving(false);
                setPreset(null);
                setStamp(null);
                setSelecting(!selecting);
              }}
            >
              Color
            </button>
            <button aria-pressed={dots} onClick={() => setDots(!dots)}>
              Grid
            </button>
            <button
              aria-pressed={pan}
              onClick={() => {
                setSelecting(false);
                select(null);
                setMoving(false);
                setPreset(null);
                setStamp(null);
                setPan(!pan);
              }}
            >
              Pan
            </button>
            <button
              aria-expanded={panel}
              aria-controls="properties"
              onClick={() => setPanel(!panel)}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                stroke="currentColor"
                fill="none"
                strokeWidth="2"
              >
                <path d="M3 7h5m4 0h9M3 17h10m4 0h4" />
                <circle cx="10" cy="7" r="2.5" />
                <circle cx="15" cy="17" r="2.5" />
              </svg>
              Settings
            </button>
          </div>
          <div
            ref={viewport}
            className="viewport"
            data-pan={pan}
            data-color={selecting}
            data-moving={!!moving}
            data-rotate={rotating}
            data-all={moveAll}
            onPointerDown={(e) => {
              if (!pan || !e.isPrimary) return;
              const v = e.currentTarget;
              v.setPointerCapture(e.pointerId);
              drag.current = {
                id: e.pointerId,
                x: e.clientX + v.scrollLeft,
                y: e.clientY + v.scrollTop,
              };
            }}
            onPointerMove={(e) => {
              const start = drag.current;
              if (!start || start.id !== e.pointerId) return;
              e.currentTarget.scrollTo(
                start.x - e.clientX,
                start.y - e.clientY,
              );
            }}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
          >
            <div
              className="sheet"
              data-grid={dots}
              style={{ width: "min(" + zoom + "cqw," + zoom * 1.5 + "cqh)" }}
            >
              <svg
                ref={drawing}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 600 400"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                onPointerDown={(e) => {
                  if (menu) {
                    setMenu(false);
                    return;
                  }
                  if (moving) {
                    if (
                      !e.isPrimary ||
                      e.button !== 0 ||
                      motion.current ||
                      !lines.length
                    )
                      return;
                    const target = (e.target as Element)
                      .closest("[data-part]")
                      ?.getAttribute("data-part");
                    if (!moveAll && target == null) return;
                    const start = new DOMPoint(
                      e.clientX,
                      e.clientY,
                    ).matrixTransform(
                      e.currentTarget.getScreenCTM()!.inverse(),
                    );
                    const ids = moveAll
                      ? lines.map((_, i) => i)
                      : moveTargets(lines, Number(target), redesigning);
                    if (rotating) select(moveAll ? null : Number(target));
                    motion.current = {
                      pivot: rotating ? rotationCenter(lines, ids) : undefined,
                      id: e.pointerId,
                      start,
                      ids,
                      source: lines,
                    };
                    e.currentTarget.setPointerCapture(e.pointerId);
                    return;
                  }
                  if (selecting && e.isPrimary && e.button === 0) {
                    const id = (e.target as Element)
                      .closest("[data-part]")
                      ?.getAttribute("data-part");
                    select(id == null ? null : Number(id));
                    return;
                  }
                  if (
                    pan ||
                    example ||
                    !e.isPrimary ||
                    e.button !== 0 ||
                    pen.current
                  )
                    return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  pen.current = {
                    id: e.pointerId,
                    stroke: { points: [], color, width, paint },
                  };
                  update(e);
                }}
                onPointerMove={update}
                onPointerUp={update}
                onLostPointerCapture={(e) => {
                  if (
                    motion.current?.id === e.pointerId ||
                    pen.current?.id === e.pointerId
                  )
                    cancel();
                }}
              >
                {paths}
                {layers.map((layer, i) => (
                  <path
                    key={i}
                    d={layer.path}
                    fill={layer.open ? "none" : layer.paint}
                    stroke={layer.accent ? "none" : "#211c30"}
                    strokeWidth={layer.width}
                  />
                ))}
                {preview && (
                  <path
                    d={
                      preview.path ??
                      (original
                        ? raw(preview.points)
                        : livePath(preview.points))
                    }
                    fill={preview.path && redesigning ? preview.paint : "none"}
                    stroke={preview.color}
                    strokeWidth={preview.width}
                  />
                )}
              </svg>
            </div>
          </div>
          {selecting ? (
            <div className="paintTools">
              <span role="status">
                {part ? "Part " + (selected! + 1) : "Select a part"}
              </span>
              {part && (
                <>
                  {[...styles[style].colors, "#211c18", "#ffffff"].map((c) => (
                    <button
                      key={c}
                      style={{ backgroundColor: c }}
                      aria-label={"Apply " + c}
                      aria-pressed={chosen === c}
                      onClick={() => recolor(c)}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="Custom part color"
                    value={chosen}
                    onChange={(e) => recolor(e.target.value)}
                  />
                </>
              )}
              <button
                onClick={() => {
                  setSelecting(false);
                  select(null);
                }}
              >
                Done
              </button>
            </div>
          ) : (
            <div className="bottomTools">
              {moving && (
                <>
                  <button
                    aria-pressed={!moveAll}
                    onClick={() => setMoveAll(false)}
                  >
                    One part
                  </button>
                  <button
                    aria-pressed={moveAll}
                    onClick={() => {
                      select(null);
                      setMoveAll(true);
                    }}
                  >
                    {rotating ? "Rotate all" : "Move all"}
                  </button>
                  {rotating && (
                    <>
                      <button
                        aria-label="Rotate left 15 degrees"
                        disabled={!lines.length || (!moveAll && !part)}
                        onClick={() => turnSelection(-15)}
                      >
                        ↶ 15°
                      </button>
                      <output>
                        {angle
                          ? angle + "°"
                          : !moveAll && !part
                            ? "Select a part"
                            : "Drag to turn"}
                      </output>
                      <button
                        aria-label="Rotate right 15 degrees"
                        disabled={!lines.length || (!moveAll && !part)}
                        onClick={() => turnSelection(15)}
                      >
                        15° ↷
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => {
                      select(null);
                      setMoving(false);
                    }}
                  >
                    Done
                  </button>
                </>
              )}
              {stamp && (
                <button aria-pressed={flip} onClick={() => setFlip(!flip)}>
                  Flip
                </button>
              )}
              {(preset || stamp) && (
                <button
                  onClick={() => {
                    setMoving(false);
                    setPreset(null);
                    setStamp(null);
                  }}
                  title="Return to freehand drawing"
                >
                  Pencil
                </button>
              )}
              <button
                aria-label="Zoom out"
                disabled={zoom <= 50}
                onClick={() => setZoom(zoom - 25)}
              >
                −
              </button>
              <button
                title="Fit canvas"
                aria-label={"Fit canvas, currently " + zoom + "%"}
                onClick={() => {
                  setZoom(100);
                  setPan(false);
                }}
              >
                {zoom}%
              </button>
              <button
                aria-label="Zoom in"
                disabled={zoom >= 300}
                onClick={() => setZoom(zoom + 25)}
              >
                +
              </button>
            </div>
          )}
        </section>
        <aside id="properties" hidden={!panel}>
          <div className="panelTitle">
            <strong>Settings</strong>
            <button aria-label="Hide settings" onClick={() => setPanel(false)}>
              ×
            </button>
          </div>
          {mode === "Redesign" && (
            <section>
              <strong>Style</strong>
              <div className="choices">
                {styles.map((s, i) => (
                  <button
                    key={s.name}
                    aria-pressed={style === i}
                    onClick={() => setStyle(i)}
                  >
                    <svg
                      viewBox="0 0 60 40"
                      width="60"
                      height="40"
                      fill={s.colors[0]}
                      stroke={s.ink}
                      strokeWidth={s.weight * 2}
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path
                        d={
                          i === 0
                            ? "M12 14h6V8h24v6h6v18H12Z"
                            : "M11 23C11 1 49 1 49 23Q48 39 30 32Q12 39 11 23Z"
                        }
                      />
                      <path
                        d="M23 18v5m14-5v5m-10 2q3 4 6 0"
                        strokeLinecap="round"
                        fill="none"
                      />
                    </svg>
                    {s.name}
                  </button>
                ))}
              </div>
              <label>
                New shape
                <input
                  type="color"
                  value={paint}
                  onChange={(e) => setPaint(e.target.value)}
                />
              </label>{" "}
              {pixel && (
                <label>
                  Soft edges
                  <input
                    type="checkbox"
                    checked={soft}
                    onChange={(e) => setSoft(e.target.checked)}
                  />
                </label>
              )}
            </section>
          )}
          {!example && (
            <section>
              <strong>Brush</strong>
              {mode !== "Redesign" && (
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
              <label htmlFor="strength">
                Smoothing <output>{strength}%</output>
              </label>
              <input
                id="strength"
                type="range"
                min="0"
                max="100"
                value={strength}
                onChange={(e) => {
                  if (original) setMode("Clean");
                  setStrength(+e.target.value);
                }}
              />
              <label>
                Snap shapes
                <input
                  type="checkbox"
                  checked={shapes}
                  onChange={(e) => {
                    if (original) setMode("Clean");
                    setShapes(e.target.checked);
                  }}
                />
              </label>
            </section>
          )}
          <div className="sampleRow">
            <button
              aria-pressed={example}
              onClick={() => {
                if (window.matchMedia("(max-width:800px)").matches)
                  setPanel(false);
                setPan(false);
                setZoom(100);
                select(null);
                setMenu(false);
                setMoving(false);
                setPreset(null);
                setStamp(null);
                setSelecting(!saved);
                if (saved) {
                  setMode(saved.mode);
                  setStyle(saved.style);

                  setSaved(null);
                } else {
                  setSaved({ mode, style });
                  setMode("Redesign");
                  setStyle(0);
                }
              }}
            >
              {example ? "Back to drawing" : "Try robot example"}
            </button>
            <small>
              {example ? (
                "Robot preview. Switch styles or download the example."
              ) : (
                <>
                  {mode === "Redesign"
                    ? pixel
                      ? "Draw closed shapes for pixel fills, highlights, and shadows."
                      : "Close a shape to fill it. Open strokes become colorful outlines."
                    : original
                      ? "Showing your original strokes. Download saves this version."
                      : shapes
                        ? "Lift your pen to smooth strokes and snap lines, ovals, and rectangles."
                        : "Lift your pen to smooth strokes without snapping shapes."}
                </>
              )}
            </small>
          </div>
        </aside>
      </div>
    </dialog>
  );
}
