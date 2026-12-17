"use client";

import type * as Leaflet from "leaflet";
import { useEffect, useRef, useState } from "react";

import { KOKRAJHAR_CENTER } from "@/lib/submissions";

import { baseMap, loadLeaflet, pinIcon } from "./leaflet";

export type LatLng = { lat: number; lng: number };

type Props = {
  value: LatLng | null;
  onChange: (value: LatLng) => void;
};

// Tap the map or drag the pin to set a location.
export function LocationPicker({ value, onChange }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const markerRef = useRef<Leaflet.Marker | null>(null);
  const leafletRef = useRef<typeof Leaflet | null>(null);
  const onChangeRef = useRef(onChange);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let cancelled = false;
    loadLeaflet().then((leaflet) => {
      if (cancelled || !el.current) return;
      leafletRef.current = leaflet;
      const map = baseMap(leaflet, el.current, { zoom: 15 });
      map.on("click", (e: Leaflet.LeafletMouseEvent) => {
        onChangeRef.current({ lat: e.latlng.lat, lng: e.latlng.lng });
      });
      mapRef.current = map;
      setReady(true);
    });
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Keep the pin in sync with the value (from a tap, a drag, or "use my location").
  useEffect(() => {
    const map = mapRef.current;
    const leaflet = leafletRef.current;
    if (!ready || !map || !leaflet) return;
    if (!value) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }
    if (!markerRef.current) {
      const marker = leaflet
        .marker([value.lat, value.lng], { draggable: true, icon: pinIcon(leaflet, "#C81D25", 40), autoPan: true })
        .addTo(map);
      marker.on("dragend", () => {
        const p = marker.getLatLng();
        onChangeRef.current({ lat: p.lat, lng: p.lng });
      });
      markerRef.current = marker;
      map.setView([value.lat, value.lng], Math.max(map.getZoom(), 16));
    } else {
      const current = markerRef.current.getLatLng();
      if (current.lat !== value.lat || current.lng !== value.lng) {
        markerRef.current.setLatLng([value.lat, value.lng]);
        map.panTo([value.lat, value.lng]);
      }
    }
  }, [value, ready]);

  return (
    <div className="relative">
      <div
        ref={el}
        className="h-64 sm:h-72 w-full overflow-hidden rounded-xl border border-stone-300 bg-[#e9efe7] z-0"
        aria-label="Map of Kokrajhar. Tap to drop a pin."
        role="application"
      />
      {!value && ready && (
        <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center z-[500]">
          <span className="rounded-full bg-[#1D1636]/85 px-3 py-1 text-xs font-semibold text-white shadow">
            Tap the map to drop a pin
          </span>
        </div>
      )}
    </div>
  );
}

export { KOKRAJHAR_CENTER };
