import React from "react";

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 44, className = "" }: BrandLogoProps) {
  const bars = [
    { x: 26, h: 18, color: "#B9201D" },
    { x: 31, h: 28, color: "#C8371A" },
    { x: 36, h: 36, color: "#D65618" },
    { x: 41, h: 32, color: "#E07A16" },
    { x: 46, h: 26, color: "#E5A913" },
    { x: 51, h: 20, color: "#C4A81B" },
    { x: 56, h: 15, color: "#8C9B22" },
    { x: 61, h: 10, color: "#4D8526" },
    { x: 66, h: 6, color: "#135029" },
  ];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer diamond */}
      <polygon
        points="50,4 96,50 50,96 4,50"
        fill="#FDF6E3"
        stroke="#135029"
        strokeWidth="5"
      />
      {/* Inner thin diamond */}
      <polygon
        points="50,11 89,50 50,89 11,50"
        fill="none"
        stroke="#E5A913"
        strokeWidth="1.5"
      />
      {/* Soundwave bars tapering to silence */}
      {bars.map((bar, idx) => (
        <rect
          key={idx}
          x={bar.x}
          y={50 - bar.h / 2}
          width="3"
          height={bar.h}
          rx="1.5"
          fill={bar.color}
        />
      ))}
      <circle cx="73" cy="50" r="2.2" fill="#135029" />
    </svg>
  );
}
