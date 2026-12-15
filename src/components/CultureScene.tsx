import React from "react";

export function CultureScene() {
  return (
    <div className="w-full overflow-hidden select-none" aria-hidden="true">
      <svg
        viewBox="0 0 1200 320"
        className="w-full h-auto block"
        preserveAspectRatio="xMidYMax slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Concentric Sunrise Glow */}
        <circle cx="600" cy="180" r="240" fill="#1A6334" opacity="0.45" />
        <circle cx="600" cy="180" r="180" fill="#20733E" opacity="0.55" />
        <circle cx="600" cy="180" r="120" fill="#2A854B" opacity="0.65" />
        <circle cx="600" cy="145" r="76" fill="#E5A913" />

        {/* Birds */}
        <path
          d="M860 65 Q870 74 880 65 M905 78 Q915 87 925 78 M950 92 Q960 101 970 92"
          stroke="#FDF6E3"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />

        {/* Rolling Hills */}
        <path
          d="M0 215 Q300 165 600 210 T1200 205 L1200 245 L0 245 Z"
          fill="#1B6637"
        />
        <path
          d="M0 230 Q320 190 640 225 T1200 220 L1200 245 L0 245 Z"
          fill="#15592E"
        />

        {/* Bunting */}
        <path d="M80 110 Q250 155 420 135" stroke="#15281C" strokeWidth="1.5" fill="none" />
        <path d="M780 135 Q950 155 1120 110" stroke="#15281C" strokeWidth="1.5" fill="none" />
        {[
          { x: 110, y: 118, c: "#B9201D" },
          { x: 155, y: 128, c: "#E5A913" },
          { x: 200, y: 136, c: "#FDF6E3" },
          { x: 245, y: 140, c: "#135029" },
          { x: 290, y: 141, c: "#B9201D" },
          { x: 335, y: 140, c: "#E5A913" },
          { x: 380, y: 137, c: "#FDF6E3" },
          { x: 820, y: 137, c: "#E5A913" },
          { x: 865, y: 140, c: "#B9201D" },
          { x: 910, y: 141, c: "#FDF6E3" },
          { x: 955, y: 140, c: "#135029" },
          { x: 1000, y: 136, c: "#E5A913" },
          { x: 1045, y: 128, c: "#B9201D" },
          { x: 1090, y: 118, c: "#FDF6E3" },
        ].map((f, i) => (
          <polygon
            key={i}
            points={`${f.x - 6},${f.y} ${f.x + 6},${f.y} ${f.x},${f.y + 13}`}
            fill={f.c}
          />
        ))}

        {/* Welcome Gate */}
        <g>
          <rect x="415" y="132" width="10" height="113" fill="#15281C" />
          <rect x="775" y="132" width="10" height="113" fill="#15281C" />
          <circle cx="420" cy="126" r="9" fill="#E5A913" />
          <circle cx="780" cy="126" r="9" fill="#E5A913" />
          <rect
            x="420"
            y="148"
            width="360"
            height="66"
            rx="5"
            fill="#D12B24"
            stroke="#E5A913"
            strokeWidth="3"
          />
          <text
            x="600"
            y="178"
            textAnchor="middle"
            fill="#FDF6E3"
            fontSize="18"
            fontWeight="800"
            letterSpacing="1.5"
          >
            WELCOME TO KOKRAJHAR
          </text>
          <text
            x="600"
            y="200"
            textAnchor="middle"
            fill="#E5A913"
            fontSize="12"
            fontWeight="700"
            letterSpacing="2.5"
          >
            HORN FREE TOWN
          </text>
        </g>

        {/* Pedestrians */}
        <g>
          <circle cx="228" cy="212" r="7" fill="#E6B89C" />
          <rect x="220" y="220" width="16" height="24" rx="4" fill="#E5A913" />
          <circle cx="298" cy="216" r="6" fill="#E6B89C" />
          <rect x="292" y="223" width="12" height="21" rx="4" fill="#FDF6E3" />

          <circle cx="885" cy="212" r="7" fill="#E6B89C" />
          <rect x="877" y="220" width="16" height="24" rx="4" fill="#D12B24" />
          <circle cx="952" cy="216" r="6" fill="#E6B89C" />
          <rect x="946" y="223" width="12" height="21" rx="4" fill="#2A854B" />
        </g>

        {/* Road */}
        <rect x="0" y="245" width="1200" height="75" fill="#15281C" />
        <line
          x1="0"
          y1="282"
          x2="1200"
          y2="282"
          stroke="#E5A913"
          strokeWidth="3"
          strokeDasharray="24 18"
        />

        {/* Center Auto-rickshaw */}
        <g transform="translate(535, 250)">
          <path d="M12 24 L22 4 L72 4 L86 24 Z" fill="#D12B24" />
          <rect x="26" y="8" width="32" height="14" rx="2" fill="#E5A913" />
          <rect x="6" y="24" width="84" height="14" rx="5" fill="#D12B24" />
          <circle cx="22" cy="40" r="7" fill="#FDF6E3" />
          <circle cx="22" cy="40" r="3" fill="#15281C" />
          <circle cx="74" cy="40" r="7" fill="#FDF6E3" />
          <circle cx="74" cy="40" r="3" fill="#15281C" />
        </g>
      </svg>
    </div>
  );
}
