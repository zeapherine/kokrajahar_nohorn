import React from "react";

interface PatternBorderProps {
  variant?: "red" | "green" | "aronai" | "dokhona";
  orientation?: "horizontal" | "vertical";
  className?: string;
}

/**
 * Authentic Boro Aronai woven pattern inspired by the traditional scarf:
 * - Outer serrated mountain-peak (Hajw) triangles
 * - Inner floral-diamond (Agor) band
 * - Herringbone divider lines
 * - Central octagonal lotus-diamond medallions alternating with winged diamonds
 * Styled in the website's forest green, crimson, gold, and cream palette.
 */
export function PatternBorder({
  variant = "aronai",
  orientation = "horizontal",
  className = "",
}: PatternBorderProps) {
  const isDokhona = variant === "dokhona";
  const bg = isDokhona
    ? "#1D1636"
    : variant === "green"
      ? "#0F5132"
      : variant === "red"
        ? "#C81D25"
        : "#0F5132";
  const accent = "#F5B700";
  const highlight = "#FFFDF7";
  const secondary = isDokhona ? "#C81D25" : "#C81D25";
  const patternId = `bodo-weave-${variant}-${orientation}`;

  if (orientation === "vertical") {
    return (
      <div
        className={`h-full w-6 sm:w-8 overflow-hidden leading-none select-none ${className}`}
        aria-hidden="true"
      >
        <svg className="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={patternId} width="32" height="64" patternUnits="userSpaceOnUse">
              <rect width="32" height="64" fill={bg} />
              {/* Left & right serrated Hajw triangles */}
              <polygon points="0,0 6,8 0,16 6,24 0,32 6,40 0,48 6,56 0,64" fill={accent} />
              <polygon points="32,0 26,8 32,16 26,24 32,32 26,40 32,48 26,56 32,64" fill={accent} />
              {/* Thin woven vertical lines */}
              <line x1="8" y1="0" x2="8" y2="64" stroke={highlight} strokeWidth="0.8" opacity="0.85" />
              <line x1="24" y1="0" x2="24" y2="64" stroke={highlight} strokeWidth="0.8" opacity="0.85" />
              {/* Central diamond Agor */}
              <g transform="translate(16, 16)">
                <polygon points="0,-7 6,0 0,7 -6,0" fill="none" stroke={highlight} strokeWidth="1.2" />
                <polygon points="0,-3.5 3,0 0,3.5 -3,0" fill={secondary} />
              </g>
              {/* Alternating star/diamond */}
              <g transform="translate(16, 48)">
                <polygon points="0,-7 6,0 0,7 -6,0" fill={accent} />
                <polygon points="0,-3.5 3,0 0,3.5 -3,0" fill={highlight} />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`w-full overflow-hidden leading-none select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        className="w-full h-11 sm:h-12 block"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={patternId}
            width="88"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            {/* Base woven fabric */}
            <rect width="88" height="48" fill={bg} />

            {/* Top & bottom serrated Hajw (mountain-peak) zig-zag */}
            <polygon points="0,0 11,9 22,0 33,9 44,0 55,9 66,0 77,9 88,0" fill={accent} />
            <polygon points="0,48 11,39 22,48 33,39 44,48 55,39 66,48 77,39 88,48" fill={accent} />

            {/* Thin woven divider lines */}
            <line x1="0" y1="11" x2="88" y2="11" stroke={highlight} strokeWidth="1" opacity="0.85" />
            <line x1="0" y1="37" x2="88" y2="37" stroke={highlight} strokeWidth="1" opacity="0.85" />

            {/* Central Octagonal Medallion (x = 26) */}
            <g transform="translate(26, 24)">
              <polygon
                points="0,-11 8,-8 11,0 8,8 0,11 -8,8 -11,0 -8,-8"
                fill="none"
                stroke={highlight}
                strokeWidth="1.6"
              />
              <polygon
                points="0,-7 5,-5 7,0 5,5 0,7 -5,5 -7,0 -5,-5"
                fill={secondary}
                stroke={accent}
                strokeWidth="1.2"
              />
              <polygon points="0,-3.5 3.5,0 0,3.5 -3.5,0" fill={highlight} />
            </g>

            {/* Alternating Winged Diamond Agor (x = 68) */}
            <g transform="translate(68, 24)">
              {/* Wings */}
              <polygon points="-14,-8 -7,-3 -14,2" fill={accent} opacity="0.9" />
              <polygon points="14,-8 7,-3 14,2" fill={accent} opacity="0.9" />
              <polygon points="-14,8 -7,3 -14,-2" fill={accent} opacity="0.9" />
              <polygon points="14,8 7,3 14,-2" fill={accent} opacity="0.9" />
              {/* Center diamond */}
              <polygon
                points="0,-9 8,0 0,9 -8,0"
                fill={highlight}
              />
              <polygon
                points="0,-5 4.5,0 0,5 -4.5,0"
                fill={secondary}
              />
              <circle cx="0" cy="0" r="1.5" fill={accent} />
            </g>

            {/* Small 4-petal floral dots between motifs */}
            <circle cx="47" cy="24" r="1.6" fill={accent} />
            <circle cx="6" cy="24" r="1.6" fill={accent} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}
