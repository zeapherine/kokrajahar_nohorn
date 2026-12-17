import React from "react";

const RULES = [
  {
    title: "Horn for danger only",
    text: "Wait five seconds. Keep the horn for real emergencies.",
    icon: <path d="M12 4 21 20H3L12 4Zm0 6v4m0 3v.01" />,
  },
  {
    title: "Silence zones near hospitals and schools",
    text: "Quiet driving, with safe zebra crossings where children and patients cross.",
    icon: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l3.5 2" />,
  },
  {
    title: "Park in the marked bays",
    text: "Clear parking lines, signs, speed limits and proper spaces for vendors.",
    icon: <path d="M5 4h14v16H5V4Zm5 13V7h3a3 3 0 0 1 0 6h-3" />,
  },
  {
    title: "Citizens keep watch",
    text: "Spot a missing sign or a noisy junction? Report it to the Municipal Board.",
    icon: <path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M16 4.5a3.5 3.5 0 0 1 0 6.5m2 4c2 .8 3 2.5 3 5" />,
  },
];

// Positions are percentages of the 400×260 drawing below.
const LABELS = [
  { text: "Civil Hospital: silence zone", x: 56, y: 17 },
  { text: "Marked parking", x: 6, y: 34 },
  { text: "Zebra crossings", x: 58, y: 77 },
];

const ZONES = [
  { cx: 252, cy: 90 },
  { cx: 150, cy: 168 },
];

const STOPS = [
  { cx: 184, cy: 122, fill: "#0F5132" },
  { cx: 142, cy: 90, fill: "#C81D25" },
  { cx: 226, cy: 196, fill: "#0F5132" },
  { cx: 346, cy: 108, fill: "#1D1636" },
];

function TownMap() {
  return (
    <figure className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm">
      <div className="relative aspect-[20/13]">
        <svg viewBox="0 0 400 260" className="h-full w-full" role="img" aria-label="Illustrative town map showing a horn free zone, with silence zones, parking and crossings">
          <rect width="400" height="260" fill="#FFFDF7" />
          <g fill="#0F5132" fillOpacity="0.1">
            <path d="M0 0h120L96 64 40 92 0 80Z" />
            <path d="M300 0h100v78l-62 8-30-34Z" />
            <path d="M0 196l74-18 46 82H0Z" />
            <path d="M288 260l22-70 90-22v92Z" />
          </g>
          {/* side streets */}
          <g fill="none" stroke="#1D1636" strokeOpacity="0.09" strokeWidth="2">
            <path d="M0 52 400 30M0 104l400 34M0 180l400 26M0 232l400-12M56 0l18 260M112 0l-6 260M244 0l20 260M318 0l-14 260M372 0l6 260M0 140 160 0M180 260 400 70" />
          </g>
          <path d="M132 70 214 40l68 14 14 62-8 70-72 34-90-14-24-66 6-44Z" fill="#C81D25" fillOpacity="0.1" stroke="#C81D25" strokeOpacity="0.45" strokeWidth="2" />
          {/* main roads */}
          <g fill="none" stroke="#1D1636" strokeOpacity="0.55" strokeWidth="4" strokeLinecap="round">
            <path d="M0 176c60-26 116-54 184-54 70 0 110 8 162-14l54-10" />
            <path d="M216 0c-8 70-24 108-32 122-12 40-28 82-74 138" />
            <path d="M184 140c34 0 42 20 66 44 24 26 54 58 66 76" />
          </g>
          {ZONES.map((z) => (
            <g key={z.cx} fill="#0F5132">
              <circle cx={z.cx} cy={z.cy} r="30" fillOpacity="0.14" />
              <circle cx={z.cx} cy={z.cy} r="19" fillOpacity="0.22" />
              <circle cx={z.cx} cy={z.cy} r="9" />
              <path d={`M${z.cx - 4} ${z.cy}h8m-4-4v8`} stroke="#FFFDF7" strokeWidth="2" />
            </g>
          ))}
          {STOPS.map((s) => (
            <g key={s.cx}>
              <circle cx={s.cx} cy={s.cy} r="10" fill={s.fill} stroke="#FFFDF7" strokeWidth="2.5" />
              <circle cx={s.cx} cy={s.cy} r="3" fill="#F5B700" />
            </g>
          ))}
        </svg>

        <span className="absolute left-2 top-2 rounded-md bg-white px-2 py-1 text-[11px] font-bold text-[#1D1636] shadow-sm sm:text-xs">
          📍 Kokrajhar town
        </span>
        {LABELS.map((l) => (
          <span
            key={l.text}
            className="absolute max-w-[42%] rounded-md bg-white/95 px-2 py-1 text-[10px] font-semibold leading-tight text-[#1D1636] shadow-sm sm:text-[11px]"
            style={{ left: `${l.x}%`, top: `${l.y}%` }}
          >
            {l.text}
          </span>
        ))}
      </div>
      <figcaption className="border-t border-stone-200/90 px-3 py-2 text-[11px] text-stone-500">
        Illustrative map. Not to scale.
      </figcaption>
    </figure>
  );
}

export function TownRules() {
  return (
    <section className="bg-[#FFFDF7] px-4 py-8 sm:px-6" aria-labelledby="changes-heading">
      <div className="mx-auto max-w-5xl">
        <h2
          id="changes-heading"
          className="text-center text-xl font-extrabold uppercase tracking-tight text-[#1D1636] sm:text-2xl"
        >
          Updated town maps &amp; rules for horn free infrastructure
        </h2>

        <div className="mt-6 grid gap-6 md:grid-cols-[1.1fr_1fr] md:items-center">
          <TownMap />

          <div>
            <h3 className="text-base font-extrabold uppercase tracking-tight text-[#1D1636]">
              Horn free town rules
            </h3>
            <ol className="mt-4 space-y-4">
              {RULES.map((rule, i) => (
                <li key={rule.title} className="flex gap-3">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-8 w-8 shrink-0 fill-none stroke-[#0F5132] stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]">
                    {rule.icon}
                  </svg>
                  <div>
                    <h4 className="text-sm font-extrabold text-[#1D1636]">
                      {i + 1}. {rule.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-stone-600">{rule.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
