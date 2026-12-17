"use client";

import type * as Leaflet from "leaflet";
import { useEffect, useRef } from "react";

import { baseMap, loadLeaflet, pinIcon, STATUS_PIN_COLORS } from "./leaflet";

export function LocationPreview({ lat, lng, status }: { lat: number; lng: number; status: string }) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadLeaflet().then((leaflet) => {
      if (cancelled || !el.current) return;
      const map = baseMap(leaflet, el.current, { center: [lat, lng], zoom: 16, zoomControl: false });
      leaflet.marker([lat, lng], { icon: pinIcon(leaflet, STATUS_PIN_COLORS[status] ?? "#C81D25") }).addTo(map);
      mapRef.current = map;
    });
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [lat, lng, status]);

  return <div ref={el} className="h-48 w-full overflow-hidden rounded-xl border border-stone-200 bg-[#e9efe7] z-0" />;
}
