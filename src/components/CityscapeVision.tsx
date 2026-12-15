import React from "react";

export function CityscapeVision() {
  return (
    <div className="w-full overflow-hidden select-none" aria-hidden="true">
      <svg
        viewBox="0 0 1200 220"
        className="w-full h-auto block"
        preserveAspectRatio="xMidYMax slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Soft background hills */}
        <path
          d="M0 140 Q280 90 560 130 T1200 115 L1200 155 L0 155 Z"
          fill="#1B6637"
          opacity="0.85"
        />

        {/* Left Buildings */}
        <g>
          <rect x="28" y="85" width="60" height="70" fill="#FDF6E3" />
          <rect x="38" y="96" width="12" height="12" fill="#15281C" />
          <rect x="64" y="96" width="12" height="12" fill="#15281C" />
          <rect x="38" y="118" width="12" height="12" fill="#15281C" />
          <rect x="64" y="118" width="12" height="12" fill="#15281C" />

          <rect x="96" y="42" width="66" height="113" fill="#D12B24" />
          <rect x="96" y="34" width="66" height="8" fill="#E5A913" />
          {[54, 78, 102].map((y) => (
            <g key={y}>
              <rect x="108" y={y} width="12" height="14" fill="#FDF6E3" />
              <rect x="136" y={y} width="12" height="14" fill="#FDF6E3" />
            </g>
          ))}

          <rect x="170" y="72" width="64" height="83" fill="#E5A913" />
          {[84, 108].map((y) => (
            <g key={y}>
              <rect x="182" y={y} width="11" height="12" fill="#15281C" />
              <rect x="210" y={y} width="11" height="12" fill="#15281C" />
            </g>
          ))}
        </g>

        {/* Right Buildings */}
        <g>
          <rect x="932" y="65" width="58" height="90" fill="#FDF6E3" />
          {[78, 102, 126].map((y) => (
            <g key={y}>
              <rect x="942" y={y} width="10" height="12" fill="#15281C" />
              <rect x="968" y={y} width="10" height="12" fill="#15281C" />
            </g>
          ))}

          <rect x="998" y="80" width="64" height="75" fill="#D12B24" />
          {[92, 116].map((y) => (
            <g key={y}>
              <rect x="1010" y={y} width="11" height="12" fill="#FDF6E3" />
              <rect x="1038" y={y} width="11" height="12" fill="#FDF6E3" />
            </g>
          ))}

          <rect x="1070" y="42" width="66" height="113" fill="#E5A913" />
          {[56, 80, 104].map((y) => (
            <g key={y}>
              <rect x="1082" y={y} width="12" height="14" fill="#15281C" />
              <rect x="1110" y={y} width="12" height="14" fill="#15281C" />
            </g>
          ))}
        </g>

        {/* Road */}
        <rect x="0" y="155" width="1200" height="65" fill="#15281C" />
        <line
          x1="0"
          y1="188"
          x2="1200"
          y2="188"
          stroke="#E5A913"
          strokeWidth="3"
          strokeDasharray="24 18"
        />

        {/* Zebra Crossing */}
        {[580, 600, 620, 640, 660, 680].map((x) => (
          <rect key={x} x={x} y="159" width="12" height="57" fill="#FDF6E3" />
        ))}

        {/* "Thank you!" speech bubble */}
        <g transform="translate(278, 86)">
          <rect
            x="0"
            y="0"
            width="96"
            height="34"
            rx="17"
            fill="#FDF6E3"
            stroke="#135029"
            strokeWidth="2"
          />
          <polygon points="32,34 40,44 46,34" fill="#FDF6E3" />
          <text
            x="48"
            y="22"
            textAnchor="middle"
            fill="#135029"
            fontSize="13"
            fontWeight="700"
          >
            Thank you!
          </text>
        </g>

        {/* Red Bus */}
        <g transform="translate(80, 140)">
          <rect x="0" y="4" width="166" height="44" rx="6" fill="#D12B24" />
          <rect x="0" y="28" width="166" height="5" fill="#E5A913" />
          {[12, 38, 64, 90, 116].map((x) => (
            <rect key={x} x={x} y="10" width="18" height="14" rx="2" fill="#FDF6E3" />
          ))}
          <rect x="142" y="10" width="16" height="16" rx="2" fill="#FDF6E3" />
          <circle cx="30" cy="50" r="7" fill="#15281C" stroke="#FDF6E3" strokeWidth="2.5" />
          <circle cx="132" cy="50" r="7" fill="#15281C" stroke="#FDF6E3" strokeWidth="2.5" />
        </g>

        {/* White Car */}
        <g transform="translate(284, 158)">
          <path d="M16 14 L28 2 L66 2 L80 14 Z" fill="#FDF6E3" />
          <rect x="6" y="14" width="90" height="14" rx="5" fill="#FDF6E3" />
          <rect x="30" y="5" width="16" height="9" rx="1" fill="#15281C" />
          <rect x="50" y="5" width="16" height="9" rx="1" fill="#15281C" />
          <circle cx="24" cy="29" r="6" fill="#15281C" stroke="#FDF6E3" strokeWidth="2" />
          <circle cx="78" cy="29" r="6" fill="#15281C" stroke="#FDF6E3" strokeWidth="2" />
        </g>

        {/* Auto-rickshaw */}
        <g transform="translate(420, 150)">
          <path d="M8 22 L16 6 L52 6 L62 22 Z" fill="#D12B24" />
          <rect x="20" y="10" width="22" height="12" rx="2" fill="#E5A913" />
          <rect x="4" y="22" width="62" height="12" rx="4" fill="#D12B24" />
          <circle cx="16" cy="36" r="6" fill="#FDF6E3" />
          <circle cx="54" cy="36" r="6" fill="#FDF6E3" />
        </g>

        {/* Yellow Car */}
        <g transform="translate(772, 158)">
          <path d="M16 14 L28 2 L66 2 L80 14 Z" fill="#E5A913" />
          <rect x="6" y="14" width="90" height="14" rx="5" fill="#E5A913" />
          <rect x="30" y="5" width="16" height="9" rx="1" fill="#15281C" />
          <rect x="50" y="5" width="16" height="9" rx="1" fill="#15281C" />
          <circle cx="24" cy="29" r="6" fill="#15281C" stroke="#FDF6E3" strokeWidth="2" />
          <circle cx="78" cy="29" r="6" fill="#15281C" stroke="#FDF6E3" strokeWidth="2" />
        </g>

        {/* Red Car */}
        <g transform="translate(925, 158)">
          <path d="M16 14 L28 2 L66 2 L80 14 Z" fill="#D12B24" />
          <rect x="6" y="14" width="90" height="14" rx="5" fill="#D12B24" />
          <rect x="30" y="5" width="16" height="9" rx="1" fill="#15281C" />
          <rect x="50" y="5" width="16" height="9" rx="1" fill="#15281C" />
          <circle cx="24" cy="29" r="6" fill="#15281C" stroke="#FDF6E3" strokeWidth="2" />
          <circle cx="78" cy="29" r="6" fill="#15281C" stroke="#FDF6E3" strokeWidth="2" />
        </g>

        {/* Auto-rickshaw (right) */}
        <g transform="translate(1070, 150)">
          <path d="M8 22 L16 6 L52 6 L62 22 Z" fill="#D12B24" />
          <rect x="20" y="10" width="22" height="12" rx="2" fill="#E5A913" />
          <rect x="4" y="22" width="62" height="12" rx="4" fill="#D12B24" />
          <circle cx="16" cy="36" r="6" fill="#FDF6E3" />
          <circle cx="54" cy="36" r="6" fill="#FDF6E3" />
        </g>
      </svg>
    </div>
  );
}
