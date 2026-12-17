"use client";

import type * as Leaflet from "leaflet";
import { useEffect, useMemo, useRef, useState } from "react";

import type { SubmissionStatus } from "@/db/schema";
import { categoryIcon, categoryLabel, STATUS_META, STATUS_ORDER } from "@/lib/submissions";

import { baseMap, loadLeaflet, pinIcon, STATUS_PIN_COLORS } from "./leaflet";

export type PortalMapPoint = {
  id: number;
  kind: "feedback" | "request";
  category: string;
  message: string;
  area: string;
  status: SubmissionStatus;
  lat: number;
  lng: number;
  createdAt: string;
};

function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

// Open items show by default; closed ones are one tap away.
const DEFAULT_VISIBLE: SubmissionStatus[] = ["new", "action", "later"];

export function PortalMap({ points, focusId }: { points: PortalMapPoint[]; focusId: number | null }) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const layerRef = useRef<Leaflet.LayerGroup | null>(null);
  const leafletRef = useRef<typeof Leaflet | null>(null);
  const [ready, setReady] = useState(false);
  const focused = points.find((p) => p.id === focusId);
  const [visible, setVisible] = useState<SubmissionStatus[]>(() =>
    focused && !DEFAULT_VISIBLE.includes(focused.status) ? [...DEFAULT_VISIBLE, focused.status] : DEFAULT_VISIBLE
  );
  const [kind, setKind] = useState<"all" | "feedback" | "request">("all");

  const shown = useMemo(
    () => points.filter((p) => visible.includes(p.status) && (kind === "all" || p.kind === kind)),
    [points, visible, kind]
  );
  const countByStatus = useMemo(() => {
    const counts: Partial<Record<SubmissionStatus, number>> = {};
    for (const p of points) if (kind === "all" || p.kind === kind) counts[p.status] = (counts[p.status] ?? 0) + 1;
    return counts;
  }, [points, kind]);

  useEffect(() => {
    let cancelled = false;
    loadLeaflet().then((leaflet) => {
      if (cancelled || !el.current) return;
      leafletRef.current = leaflet;
      const map = baseMap(leaflet, el.current, { zoom: 14, scrollWheelZoom: true });
      layerRef.current = leaflet.layerGroup().addTo(map);
      mapRef.current = map;
      setReady(true);
    });
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const leaflet = leafletRef.current;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!ready || !leaflet || !map || !layer) return;
    layer.clearLayers();
    let focusMarker: Leaflet.Marker | null = null;
    for (const p of shown) {
      const marker = leaflet
        .marker([p.lat, p.lng], {
          icon: pinIcon(leaflet, STATUS_PIN_COLORS[p.status], p.id === focusId ? 44 : 32),
          title: categoryLabel(p.kind, p.category),
          zIndexOffset: p.id === focusId ? 1000 : p.status === "action" ? 500 : 0,
        })
        .bindPopup(
          `<div style="min-width:200px;max-width:240px">
            <div style="font-size:12px;font-weight:700">${categoryIcon(p.kind, p.category)} ${escapeHtml(categoryLabel(p.kind, p.category))}</div>
            <div style="font-size:11px;color:#57534e;margin-top:2px">${escapeHtml(STATUS_META[p.status].label)}${p.area ? ` · ${escapeHtml(p.area)}` : ""}</div>
            <div style="font-size:13px;margin:6px 0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${escapeHtml(p.message)}</div>
            <a href="/portal/inbox?status=all&id=${p.id}" style="font-size:12px;font-weight:700;color:#0F5132">Open in inbox →</a>
          </div>`
        )
        .addTo(layer);
      if (p.id === focusId) focusMarker = marker;
    }
    if (focusMarker) {
      map.setView(focusMarker.getLatLng(), 17);
      focusMarker.openPopup();
    } else if (shown.length > 0) {
      map.fitBounds(leaflet.latLngBounds(shown.map((p) => [p.lat, p.lng] as [number, number])), { padding: [40, 40], maxZoom: 16 });
    }
  }, [shown, ready, focusId]);

  function toggle(status: SubmissionStatus) {
    setVisible((v) => (v.includes(status) ? v.filter((s) => s !== status) : [...v, status]));
  }

  return (
    <div className="flex flex-col gap-3 h-full">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-full bg-white ring-1 ring-stone-200 p-0.5 text-xs font-semibold">
          {(["all", "request", "feedback"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              aria-pressed={kind === k}
              className={`rounded-full px-3 py-1.5 ${kind === k ? "bg-[#0F5132] text-white" : "text-stone-600"}`}
            >
              {k === "all" ? "All" : k === "request" ? "Requests" : "Feedback"}
            </button>
          ))}
        </div>
        {STATUS_ORDER.map((s) => {
          const on = visible.includes(s);
          return (
            <button
              key={s}
              type="button"
              onClick={() => toggle(s)}
              aria-pressed={on}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${
                on ? "bg-white text-[#1D1636] ring-stone-300" : "bg-transparent text-stone-400 ring-stone-200 line-through"
              }`}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_PIN_COLORS[s] }} aria-hidden="true" />
              {STATUS_META[s].label}
              <span className="tabular-nums text-stone-400">{countByStatus[s] ?? 0}</span>
            </button>
          );
        })}
      </div>
      <div ref={el} className="min-h-[24rem] flex-1 w-full overflow-hidden rounded-2xl border border-stone-200 bg-[#e9efe7] z-0" />
      <p className="text-xs text-stone-500">
        Showing {shown.length} of {points.length} pinned submissions. Tap a pin for details.
      </p>
    </div>
  );
}
