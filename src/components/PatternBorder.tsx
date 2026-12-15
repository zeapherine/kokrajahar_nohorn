import React from "react";

interface PatternBorderProps {
  variant?: "red" | "green";
  className?: string;
}

export function PatternBorder({
  variant = "red",
  className = "",
}: PatternBorderProps) {
  const bg = variant === "red" ? "#B9201D" : "#135029";
  const accent = variant === "red" ? "#E5A913" : "#E5A913";
  const inner = variant === "red" ? "#FDF6E3" : "#FDF6E3";
  const patternId = `diamond-pattern-${variant}`;

  return (
    <div className={`w-full overflow-hidden leading-none ${className}`} aria-hidden="true">
      <svg
        className="w-full h-7 sm:h-8 block"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={patternId}
            width="40"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <rect width="40" height="32" fill={bg} />
            <polygon
              points="20,2 38,16 20,30 2,16"
              fill="none"
              stroke={inner}
              strokeWidth="2"
            />
            <polygon points="20,7 31,16 20,25 9,16" fill={accent} />
            <polygon points="20,11 26,16 20,21 14,16" fill={bg} />
            <circle cx="0" cy="16" r="2.5" fill={inner} />
            <circle cx="40" cy="16" r="2.5" fill={inner} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}
