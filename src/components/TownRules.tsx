import React from "react";
import { TownMap } from "./TownMap";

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
