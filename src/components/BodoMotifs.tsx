import React from "react";

/** Sijou Plant: Sacred Bathou symbol encircled by bamboo Bera */
export function SijouPlantIcon({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      {/* Bamboo Bera enclosure */}
      <circle cx="24" cy="26" r="18" stroke="#F5B700" strokeWidth="2" strokeDasharray="4 3" />
      <circle cx="24" cy="26" r="14" stroke="#0F5132" strokeWidth="1.5" />
      {/* Sijou central stem & branches */}
      <path d="M24 38V14" stroke="#0F5132" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M24 28C19 28 17 24 17 20" stroke="#0F5132" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M24 25C29 25 31 21 31 17" stroke="#0F5132" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M24 20C21 18 20 15 21 12" stroke="#0F5132" strokeWidth="2.4" strokeLinecap="round" />
      {/* Sacred 5-element star */}
      <circle cx="24" cy="10" r="2.2" fill="#C81D25" />
    </svg>
  );
}

/** Siphung: Traditional long 5-hole Bodo bamboo flute */
export function SiphungIcon({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <g transform="rotate(-35 24 24)">
        <rect x="4" y="21" width="40" height="6" rx="3" fill="#F5B700" stroke="#1D1636" strokeWidth="2" />
        <line x1="12" y1="21" x2="12" y2="27" stroke="#C81D25" strokeWidth="2" />
        <line x1="36" y1="21" x2="36" y2="27" stroke="#C81D25" strokeWidth="2" />
        <circle cx="18" cy="24" r="1.3" fill="#1D1636" />
        <circle cx="22" cy="24" r="1.3" fill="#1D1636" />
        <circle cx="26" cy="24" r="1.3" fill="#1D1636" />
        <circle cx="30" cy="24" r="1.3" fill="#1D1636" />
        <circle cx="34" cy="24" r="1.3" fill="#1D1636" />
      </g>
    </svg>
  );
}

/** Kham: Traditional barrel-shaped two-sided Bodo drum */
export function KhamIcon({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M10 16C18 12 30 12 38 16L36 32C28 36 20 36 12 32L10 16Z"
        fill="#C81D25"
        stroke="#1D1636"
        strokeWidth="2"
      />
      <ellipse cx="11" cy="24" rx="3.5" ry="9" fill="#FFFDF7" stroke="#1D1636" strokeWidth="2" />
      <ellipse cx="37" cy="24" rx="3.5" ry="9" fill="#FFFDF7" stroke="#1D1636" strokeWidth="2" />
      <path d="M14 17L20 31M20 15L26 33M26 15L32 31M32 16L35 28" stroke="#F5B700" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Serja: 4-string bowed Bodo folk fiddle */
export function SerjaIcon({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <ellipse cx="24" cy="31" rx="8" ry="10" fill="#0F5132" stroke="#1D1636" strokeWidth="2" />
      <rect x="22" y="8" width="4" height="16" rx="2" fill="#F5B700" stroke="#1D1636" strokeWidth="1.8" />
      <circle cx="24" cy="8" r="3" fill="#C81D25" stroke="#1D1636" strokeWidth="1.6" />
      <line x1="23" y1="10" x2="23" y2="38" stroke="#FFFDF7" strokeWidth="1" />
      <line x1="25" y1="10" x2="25" y2="38" stroke="#FFFDF7" strokeWidth="1" />
      <line x1="10" y1="26" x2="38" y2="34" stroke="#F5B700" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Jotha: Pair of traditional brass cymbals */
export function JothaIcon({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="19" cy="24" r="11" fill="#F5B700" stroke="#1D1636" strokeWidth="2" />
      <circle cx="19" cy="24" r="3" fill="#C81D25" />
      <circle cx="29" cy="24" r="11" fill="#F5B700" fillOpacity="0.88" stroke="#1D1636" strokeWidth="2" />
      <circle cx="29" cy="24" r="3" fill="#C81D25" />
    </svg>
  );
}

/** Shikri Agor: Traditional Bodo butterfly weaving motif */
export function ShikriAgorIcon({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <polygon points="24,24 8,12 12,24 8,36" fill="#F5B700" stroke="#1D1636" strokeWidth="1.8" strokeLinejoin="round" />
      <polygon points="24,24 40,12 36,24 40,36" fill="#F5B700" stroke="#1D1636" strokeWidth="1.8" strokeLinejoin="round" />
      <polygon points="18,24 13,19 15,24 13,29" fill="#C81D25" />
      <polygon points="30,24 35,19 33,24 35,29" fill="#C81D25" />
      <rect x="22.5" y="13" width="3" height="22" rx="1.5" fill="#1D1636" />
      <path d="M23 13L19 8M25 13L29 8" stroke="#1D1636" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Parrow Megon: Pigeon's Eye geometric motif */
export function ParrowMegonIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <polygon points="16,2 30,16 16,30 2,16" fill="#0F5132" stroke="#F5B700" strokeWidth="2" />
      <polygon points="16,8 24,16 16,24 8,16" fill="#FFFDF7" />
      <polygon points="16,12 20,16 16,20 12,16" fill="#C81D25" />
    </svg>
  );
}
