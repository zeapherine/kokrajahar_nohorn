"use client";

import React, { useRef, useState } from "react";

// Drawing space is 400×260; the map can be dragged across a larger world.
const BASE_W = 400;
const BASE_H = 260;
const WORLD = { x0: -120, y0: -80, x1: 520, y1: 340 };
const MIN_W = 160;
const MAX_W = BASE_W;

type View = { x: number; y: number; w: number };

const clampView = (v: View): View => {
  const w = Math.min(MAX_W, Math.max(MIN_W, v.w));
  const h = (w * BASE_H) / BASE_W;
  return {
    w,
    x: Math.min(WORLD.x1 - w, Math.max(WORLD.x0, v.x)),
    y: Math.min(WORLD.y1 - h, Math.max(WORLD.y0, v.y)),
  };
};

const HOME: View = { x: 0, y: 0, w: BASE_W };

const LEGEND = [
  { key: "core", label: "Horn free core", note: "No honking inside this area", color: "#C81D25", shape: "area" },
  { key: "silence", label: "Silence zone", note: "Hospital and school frontage", color: "#0F5132", shape: "ring" },
  { key: "zebra", label: "Zebra crossing", note: "Slow down, wait for people", color: "#0F5132", shape: "dot" },
  { key: "parking", label: "Marked parking", note: "Park only in the bays", color: "#C81D25", shape: "dot" },
  { key: "vendor", label: "Vendor space", note: "Proper spots for vendors", color: "#1D1636", shape: "dot" },
] as const;

const SILENCE = [
  { cx: 252, cy: 90, label: "Civil Hospital" },
  { cx: 150, cy: 168, label: "School zone" },
];

const STOPS = [
  { cx: 184, cy: 122, fill: "#0F5132", label: "Zebra crossing" },
  { cx: 142, cy: 90, fill: "#C81D25", label: "Marked parking" },
  { cx: 226, cy: 196, fill: "#0F5132", label: "Zebra crossing" },
  { cx: 346, cy: 108, fill: "#1D1636", label: "Vendor space" },
];

function Tag({ x, y, text, color }: { x: number; y: number; text: string; color: string }) {
  const w = text.length * 5.1 + 12;
  return (
    <g transform={`translate(${x - w / 2} ${y})`} pointerEvents="none">
      <rect width={w} height="15" rx="4" fill="#FFFFFF" fillOpacity="0.96" stroke={color} strokeOpacity="0.5" />
      <text x={w / 2} y="10.6" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#1D1636" fontFamily="inherit">
        {text}
      </text>
    </g>
  );
}

export function TownMap() {
  const [view, setView] = useState<View>(HOME);
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ id: number; px: number; py: number; v: View } | null>(null);

  const zoomBy = (factor: number) =>
    setView((v) => {
      const w = Math.min(MAX_W, Math.max(MIN_W, v.w * factor));
      const h = (w * BASE_H) / BASE_W;
      const cx = v.x + v.w / 2;
      const cy = v.y + (v.w * BASE_H) / BASE_W / 2;
      return clampView({ w, x: cx - w / 2, y: cy - h / 2 });
    });

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, px: e.clientX, py: e.clientY, v: view };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    const svg = svgRef.current;
    if (!d || d.id !== e.pointerId || !svg) return;
    const scale = d.v.w / svg.getBoundingClientRect().width;
    setView(clampView({ w: d.v.w, x: d.v.x - (e.clientX - d.px) * scale, y: d.v.y - (e.clientY - d.py) * scale }));
  };

  const endDrag = (e: React.PointerEvent<SVGSVGElement>) => {
    if (drag.current?.id === e.pointerId) {
      drag.current = null;
      setDragging(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    const step = view.w * 0.12;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const m = moves[e.key];
    if (m) {
      e.preventDefault();
      setView((v) => clampView({ ...v, x: v.x + m[0], y: v.y + m[1] }));
    } else if (e.key === "+" || e.key === "=") zoomBy(0.75);
    else if (e.key === "-") zoomBy(1.33);
  };

  const h = (view.w * BASE_H) / BASE_W;
  const zoomedIn = view.w < 260;
  const btn =
    "grid h-8 w-8 place-items-center rounded-md bg-white text-base font-bold text-[#1D1636] shadow-sm ring-1 ring-stone-200 transition active:scale-95 hover:bg-stone-50 disabled:opacity-40";

  return (
    <figure className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm">
      <div className="relative aspect-[20/13] select-none">
        <svg
          ref={svgRef}
          viewBox={`${view.x} ${view.y} ${view.w} ${h}`}
          className={`h-full w-full touch-none outline-offset-[-3px] ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
          role="application"
          tabIndex={0}
          aria-label="Illustrative, draggable town map showing the horn free core, silence zones, zebra crossings, parking and vendor spaces. Use arrow keys to move and plus or minus to zoom."
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={onKeyDown}
        >
          <rect x={WORLD.x0} y={WORLD.y0} width={WORLD.x1 - WORLD.x0} height={WORLD.y1 - WORLD.y0} fill="#FFFDF7" />
          <g fill="#0F5132" fillOpacity="0.1">
            <path d="M-120 -80H120L96 64 40 92 -40 80-120 40Z" />
            <path d="M300 -80H520V90l-182-4-30-34Z" />
            <path d="M-120 196 74 178l46 82-40 80h-200Z" />
            <path d="M288 260l22-70 210-22v172H270Z" />
          </g>
          {/* side streets */}
          <g fill="none" stroke="#1D1636" strokeOpacity="0.09" strokeWidth="2">
            <path d="M-120 58 520 22M-120 104 520 142M-120 180 520 210M-120 232 520 218M-120 290 520 262M-120 -20 520 -40M56 -80l18 420M112 -80l-6 420M244 -80l20 420M318 -80l-14 420M372 -80l6 420M-60 -80l-14 420M450 -80l6 420M-120 200 160 0M180 340 520 20" />
          </g>
          {/* horn free core */}
          <path d="M132 70 214 40l68 14 14 62-8 70-72 34-90-14-24-66 6-44Z" fill="#C81D25" fillOpacity="0.1" stroke="#C81D25" strokeOpacity="0.45" strokeWidth="2" />
          {/* main roads */}
          <g fill="none" stroke="#1D1636" strokeOpacity="0.55" strokeWidth="4" strokeLinecap="round">
            <path d="M-120 240C-60 214 56 150 184 122c70 0 110 8 162-14l174-30" />
            <path d="M216 -80c-8 150-24 188-32 202-12 40-28 82-74 138l-30 60" />
            <path d="M184 140c34 0 42 20 66 44 24 26 54 58 66 76l30 80" />
          </g>
          {SILENCE.map((z) => (
            <g key={z.label} fill="#0F5132">
              <circle cx={z.cx} cy={z.cy} r="30" fillOpacity="0.14" />
              <circle cx={z.cx} cy={z.cy} r="19" fillOpacity="0.22" />
              <circle cx={z.cx} cy={z.cy} r="9" />
              <path d={`M${z.cx - 4} ${z.cy}h8m-4-4v8`} stroke="#FFFDF7" strokeWidth="2" />
            </g>
          ))}
          {STOPS.map((s) => (
            <g key={`${s.cx}-${s.cy}`}>
              <circle cx={s.cx} cy={s.cy} r="10" fill={s.fill} stroke="#FFFDF7" strokeWidth="2.5" />
              <circle cx={s.cx} cy={s.cy} r="3" fill="#F5B700" />
            </g>
          ))}

          {/* labels travel with the map */}
          <Tag x={175} y={26} text="Horn free core" color="#C81D25" />
          {SILENCE.map((z) => (
            <Tag key={z.label} x={z.cx} y={z.cy + 34} text={`${z.label}: silence zone`} color="#0F5132" />
          ))}
          {STOPS.map((s) => (
            <Tag key={`t-${s.cx}`} x={s.cx} y={s.cy + 14} text={s.label} color={s.fill} />
          ))}
        </svg>

        <span className="pointer-events-none absolute left-2 top-2 rounded-md bg-white px-2 py-1 text-[11px] font-bold text-[#1D1636] shadow-sm sm:text-xs">
          📍 Kokrajhar town
        </span>
        <div className="absolute right-2 top-2 flex flex-col gap-1.5">
          <button type="button" className={btn} onClick={() => zoomBy(0.75)} disabled={view.w <= MIN_W} aria-label="Zoom in">
            +
          </button>
          <button type="button" className={btn} onClick={() => zoomBy(1.33)} disabled={view.w >= MAX_W} aria-label="Zoom out">
            −
          </button>
          <button
            type="button"
            className={btn}
            onClick={() => setView(HOME)}
            disabled={view.x === 0 && view.y === 0 && view.w === BASE_W}
            aria-label="Reset map view"
          >
            ⌂
          </button>
        </div>
        <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-[#1D1636]/85 px-2.5 py-1 text-[10px] font-semibold text-white">
          {zoomedIn ? "Drag to move" : "Drag to explore · + to zoom"}
        </span>
      </div>

      <ul className="grid grid-cols-1 gap-x-4 gap-y-2 border-t border-stone-200/90 px-3 py-3 sm:grid-cols-2" aria-label="Map key">
        {LEGEND.map((l) => (
          <li key={l.key} className="flex items-start gap-2">
            <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0">
              {l.shape === "area" && <rect x="1.5" y="3" width="13" height="10" rx="2" fill={l.color} fillOpacity="0.15" stroke={l.color} strokeWidth="1.5" />}
              {l.shape === "ring" && (
                <>
                  <circle cx="8" cy="8" r="7" fill={l.color} fillOpacity="0.18" />
                  <circle cx="8" cy="8" r="3.5" fill={l.color} />
                </>
              )}
              {l.shape === "dot" && (
                <>
                  <circle cx="8" cy="8" r="6.5" fill={l.color} />
                  <circle cx="8" cy="8" r="2" fill="#F5B700" />
                </>
              )}
            </svg>
            <span className="text-[11px] leading-tight text-stone-600">
              <b className="block text-[#1D1636]">{l.label}</b>
              {l.note}
            </span>
          </li>
        ))}
      </ul>
      <figcaption className="border-t border-stone-200/90 px-3 py-2 text-[11px] text-stone-500">
        Illustrative map. Not to scale.
      </figcaption>
    </figure>
  );
}
