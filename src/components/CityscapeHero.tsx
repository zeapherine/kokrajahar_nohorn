import React from "react";

export function CityscapeHero() {
  return (
    <div className="w-full overflow-hidden select-none" aria-hidden="true">
      <svg
        viewBox="0 0 1200 320"
        className="w-full h-auto block"
        preserveAspectRatio="xMidYMax slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Glowing Sun */}
        <circle cx="215" cy="80" r="56" fill="#1A6334" opacity="0.55" />
        <circle cx="215" cy="80" r="36" fill="#E5A913" />

        {/* Rolling Hills */}
        <path
          d="M0 220 Q220 155 460 205 T920 190 T1200 215 L1200 250 L0 250 Z"
          fill="#1B6637"
          opacity="0.7"
        />
        <path
          d="M0 235 Q300 185 600 225 T1200 215 L1200 250 L0 250 Z"
          fill="#15592E"
        />

        {/* Left Buildings */}
        <g>
          {/* Small dark red building */}
          <rect x="10" y="170" width="52" height="80" fill="#B9201D" />
          <rect x="10" y="162" width="52" height="8" fill="#E5A913" />
          <rect x="20" y="182" width="10" height="14" fill="#15281C" />
          <rect x="40" y="182" width="10" height="14" fill="#15281C" />
          <rect x="20" y="206" width="10" height="14" fill="#15281C" />
          <rect x="40" y="206" width="10" height="14" fill="#15281C" />

          {/* Tall red building */}
          <rect x="72" y="120" width="64" height="130" fill="#D12B24" />
          <rect x="72" y="112" width="64" height="8" fill="#E5A913" />
          {[132, 156, 180, 204].map((y) => (
            <g key={y}>
              <rect x="84" y={y} width="12" height="14" fill="#FDF6E3" />
              <rect x="110" y={y} width="12" height="14" fill="#FDF6E3" />
            </g>
          ))}

          {/* Yellow building */}
          <rect x="144" y="165" width="54" height="85" fill="#E5A913" />
          {[178, 202].map((y) => (
            <g key={y}>
              <rect x="154" y={y} width="10" height="12" fill="#15281C" />
              <rect x="176" y={y} width="10" height="12" fill="#15281C" />
            </g>
          ))}

          {/* Tall white building */}
          <rect x="206" y="130" width="58" height="120" fill="#FDF6E3" />
          <rect x="206" y="122" width="58" height="8" fill="#B9201D" />
          {[142, 166, 190, 214].map((y) => (
            <g key={y}>
              <rect x="218" y={y} width="10" height="14" fill="#15281C" />
              <rect x="240" y={y} width="10" height="14" fill="#15281C" />
            </g>
          ))}

          {/* Red building */}
          <rect x="272" y="155" width="56" height="95" fill="#D12B24" />
          {[168, 192, 216].map((y) => (
            <g key={y}>
              <rect x="282" y={y} width="10" height="12" fill="#FDF6E3" />
              <rect x="304" y={y} width="10" height="12" fill="#FDF6E3" />
            </g>
          ))}

          {/* White building */}
          <rect x="336" y="138" width="52" height="112" fill="#FDF6E3" />
          <rect x="336" y="130" width="52" height="8" fill="#E5A913" />
          {[150, 174, 198].map((y) => (
            <g key={y}>
              <rect x="346" y={y} width="10" height="12" fill="#15281C" />
              <rect x="366" y={y} width="10" height="12" fill="#15281C" />
            </g>
          ))}

          {/* Yellow building */}
          <rect x="396" y="168" width="54" height="82" fill="#E5A913" />
          {[182, 206].map((y) => (
            <g key={y}>
              <rect x="406" y={y} width="10" height="12" fill="#15281C" />
              <rect x="428" y={y} width="10" height="12" fill="#15281C" />
            </g>
          ))}
        </g>

        {/* Right Buildings */}
        <g>
          <rect x="765" y="158" width="54" height="92" fill="#FDF6E3" />
          {[172, 196, 220].map((y) => (
            <g key={y}>
              <rect x="775" y={y} width="10" height="12" fill="#15281C" />
              <rect x="797" y={y} width="10" height="12" fill="#15281C" />
            </g>
          ))}

          <rect x="827" y="120" width="62" height="130" fill="#D12B24" />
          <rect x="827" y="112" width="62" height="8" fill="#E5A913" />
          {[134, 158, 182, 206].map((y) => (
            <g key={y}>
              <rect x="839" y={y} width="11" height="14" fill="#FDF6E3" />
              <rect x="864" y={y} width="11" height="14" fill="#FDF6E3" />
            </g>
          ))}

          <rect x="897" y="146" width="58" height="104" fill="#E5A913" />
          {[160, 184, 208].map((y) => (
            <g key={y}>
              <rect x="908" y={y} width="10" height="12" fill="#15281C" />
              <rect x="932" y={y} width="10" height="12" fill="#15281C" />
            </g>
          ))}

          <rect x="963" y="115" width="58" height="135" fill="#FDF6E3" />
          <rect x="963" y="107" width="58" height="8" fill="#135029" />
          {[130, 154, 178, 202].map((y) => (
            <g key={y}>
              <rect x="974" y={y} width="10" height="13" fill="#15281C" />
              <rect x="998" y={y} width="10" height="13" fill="#15281C" />
            </g>
          ))}

          <rect x="1029" y="156" width="56" height="94" fill="#D12B24" />
          {[170, 194, 218].map((y) => (
            <g key={y}>
              <rect x="1040" y={y} width="10" height="12" fill="#FDF6E3" />
              <rect x="1062" y={y} width="10" height="12" fill="#FDF6E3" />
            </g>
          ))}

          <rect x="1093" y="138" width="52" height="112" fill="#FDF6E3" />
          <rect x="1093" y="130" width="52" height="8" fill="#B9201D" />
          {[150, 174, 198].map((y) => (
            <g key={y}>
              <rect x="1104" y={y} width="10" height="12" fill="#15281C" />
              <rect x="1124" y={y} width="10" height="12" fill="#15281C" />
            </g>
          ))}

          <rect x="1153" y="166" width="47" height="84" fill="#E5A913" />
          {[180, 204].map((y) => (
            <g key={y}>
              <rect x="1162" y={y} width="9" height="12" fill="#15281C" />
              <rect x="1180" y={y} width="9" height="12" fill="#15281C" />
            </g>
          ))}
        </g>

        {/* Trees */}
        <g>
          <rect x="467" y="226" width="6" height="24" fill="#0E381D" />
          <circle cx="470" cy="214" r="18" fill="#237A42" />
          <rect x="732" y="226" width="6" height="24" fill="#0E381D" />
          <circle cx="735" cy="214" r="18" fill="#237A42" />
        </g>

        {/* Festive Bunting */}
        <path d="M360 135 Q435 168 504 156" stroke="#15281C" strokeWidth="1.5" fill="none" />
        <path d="M696 156 Q765 168 840 135" stroke="#15281C" strokeWidth="1.5" fill="none" />
        {[
          { x: 380, y: 144, c: "#B9201D" },
          { x: 405, y: 153, c: "#E5A913" },
          { x: 430, y: 158, c: "#FDF6E3" },
          { x: 455, y: 160, c: "#135029" },
          { x: 480, y: 158, c: "#B9201D" },
          { x: 720, y: 158, c: "#E5A913" },
          { x: 745, y: 160, c: "#B9201D" },
          { x: 770, y: 158, c: "#FDF6E3" },
          { x: 795, y: 153, c: "#135029" },
          { x: 820, y: 144, c: "#E5A913" },
        ].map((f, i) => (
          <polygon
            key={i}
            points={`${f.x - 6},${f.y} ${f.x + 6},${f.y} ${f.x},${f.y + 12}`}
            fill={f.c}
          />
        ))}

        {/* Welcome Gate */}
        <g>
          <rect x="500" y="156" width="8" height="94" fill="#15281C" />
          <rect x="692" y="156" width="8" height="94" fill="#15281C" />
          <circle cx="504" cy="152" r="7" fill="#E5A913" />
          <circle cx="696" cy="152" r="7" fill="#E5A913" />
          <rect
            x="504"
            y="174"
            width="192"
            height="42"
            rx="4"
            fill="#D12B24"
            stroke="#E5A913"
            strokeWidth="2.5"
          />
          <text
            x="600"
            y="194"
            textAnchor="middle"
            fill="#FDF6E3"
            fontSize="12"
            fontWeight="800"
            letterSpacing="1"
          >
            WELCOME TO KOKRAJHAR
          </text>
          <text
            x="600"
            y="208"
            textAnchor="middle"
            fill="#E5A913"
            fontSize="8.5"
            fontWeight="700"
            letterSpacing="1.5"
          >
            HORN FREE TOWN
          </text>
        </g>

        {/* Road */}
        <rect x="0" y="250" width="1200" height="70" fill="#15281C" />
        {/* Dashed Road Line */}
        <line
          x1="0"
          y1="285"
          x2="1200"
          y2="285"
          stroke="#E5A913"
          strokeWidth="3"
          strokeDasharray="24 18"
        />

        {/* Zebra Crossing */}
        {[540, 560, 580, 600, 620, 640].map((x) => (
          <rect key={x} x={x} y="254" width="12" height="62" fill="#FDF6E3" />
        ))}

        {/* Pedestrians on Zebra Crossing */}
        <g>
          <circle cx="572" cy="272" r="5" fill="#E5A913" />
          <rect x="568" y="278" width="8" height="18" rx="3" fill="#E5A913" />
          <circle cx="614" cy="270" r="5" fill="#FDF6E3" />
          <rect x="610" y="276" width="8" height="20" rx="3" fill="#D12B24" />
        </g>

        {/* Auto-rickshaw (left) */}
        <g transform="translate(95, 250)">
          <path d="M8 22 L16 6 L52 6 L62 22 Z" fill="#D12B24" />
          <rect x="20" y="10" width="22" height="12" rx="2" fill="#E5A913" />
          <rect x="4" y="22" width="62" height="12" rx="4" fill="#D12B24" />
          <circle cx="16" cy="36" r="6" fill="#FDF6E3" />
          <circle cx="16" cy="36" r="3" fill="#15281C" />
          <circle cx="54" cy="36" r="6" fill="#FDF6E3" />
          <circle cx="54" cy="36" r="3" fill="#15281C" />
        </g>

        {/* White Car */}
        <g transform="translate(245, 256)">
          <path d="M16 14 L28 2 L66 2 L80 14 Z" fill="#FDF6E3" />
          <rect x="6" y="14" width="90" height="14" rx="5" fill="#FDF6E3" />
          <rect x="30" y="5" width="16" height="9" rx="1" fill="#15281C" />
          <rect x="50" y="5" width="16" height="9" rx="1" fill="#15281C" />
          <circle cx="24" cy="29" r="6" fill="#15281C" stroke="#FDF6E3" strokeWidth="2" />
          <circle cx="78" cy="29" r="6" fill="#15281C" stroke="#FDF6E3" strokeWidth="2" />
        </g>

        {/* Red Bus */}
        <g transform="translate(835, 240)">
          <rect x="0" y="4" width="136" height="40" rx="6" fill="#D12B24" />
          <rect x="0" y="26" width="136" height="5" fill="#E5A913" />
          {[10, 32, 54, 76, 98].map((x) => (
            <rect key={x} x={x} y="10" width="16" height="12" rx="2" fill="#FDF6E3" />
          ))}
          <rect x="118" y="10" width="12" height="14" rx="2" fill="#FDF6E3" />
          <circle cx="26" cy="45" r="7" fill="#15281C" stroke="#FDF6E3" strokeWidth="2.5" />
          <circle cx="110" cy="45" r="7" fill="#15281C" stroke="#FDF6E3" strokeWidth="2.5" />
        </g>

        {/* Yellow Car */}
        <g transform="translate(1050, 256)">
          <path d="M16 14 L28 2 L66 2 L80 14 Z" fill="#E5A913" />
          <rect x="6" y="14" width="90" height="14" rx="5" fill="#E5A913" />
          <rect x="30" y="5" width="16" height="9" rx="1" fill="#15281C" />
          <rect x="50" y="5" width="16" height="9" rx="1" fill="#15281C" />
          <circle cx="24" cy="29" r="6" fill="#15281C" stroke="#FDF6E3" strokeWidth="2" />
          <circle cx="78" cy="29" r="6" fill="#15281C" stroke="#FDF6E3" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}
