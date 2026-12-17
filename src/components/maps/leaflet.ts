"use client";

import "leaflet/dist/leaflet.css";

import type * as Leaflet from "leaflet";

import { KOKRAJHAR_CENTER } from "@/lib/submissions";

export type L = typeof Leaflet;

// Leaflet touches `window` at import time, so load it only in the browser.
export function loadLeaflet(): Promise<L> {
  return import("leaflet").then((m) => (m.default ?? m) as L);
}

export function baseMap(leaflet: L, el: HTMLElement, options: Leaflet.MapOptions = {}) {
  const map = leaflet.map(el, {
    center: [KOKRAJHAR_CENTER.lat, KOKRAJHAR_CENTER.lng],
    zoom: 14,
    scrollWheelZoom: false,
    ...options,
  });
  leaflet
    .tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    })
    .addTo(map);
  return map;
}

// Teardrop pin drawn in SVG, so no marker image assets are needed.
export function pinIcon(leaflet: L, color: string, size = 34) {
  const html = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" style="filter:drop-shadow(0 2px 2px rgba(29,22,54,.35))"><path d="M12 22s-7-6.1-7-12a7 7 0 0 1 14 0c0 5.9-7 12-7 12z" fill="${color}" stroke="#FFFDF7" stroke-width="1.6"/><circle cx="12" cy="10" r="2.6" fill="#FFFDF7"/></svg>`;
  return leaflet.divIcon({
    html,
    className: "khf-pin",
    iconSize: [size, size],
    iconAnchor: [size / 2, size - 2],
    popupAnchor: [0, -size + 6],
  });
}

export const STATUS_PIN_COLORS: Record<string, string> = {
  new: "#F5B700",
  action: "#C81D25",
  later: "#1D1636",
  resolved: "#0F5132",
  dismissed: "#a8a29e",
};
