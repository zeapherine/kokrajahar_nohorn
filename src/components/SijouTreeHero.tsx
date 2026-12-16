import React from "react";
import Image from "next/image";

/**
 * Realistic Bathousali (Bathou Altar) & Sijou Tree hero showcase
 * with floating Five Elements badges (Bar, Or, Ha, Dwi, Okhrang).
 */
export function SijouTreeHero() {
  const elements = [
    { label: "OKHRANG · SKY", pos: "top-4 left-1/2 -translate-x-1/2" },
    { label: "BAR · AIR", pos: "top-16 left-4" },
    { label: "OR · WARMTH", pos: "top-16 right-4" },
    { label: "DWI · WATER", pos: "bottom-20 left-4" },
    { label: "HA · EARTH", pos: "bottom-20 right-4" },
  ];

  return (
    <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-[#F5B700] aspect-[4/3] bg-[#1D1636]">
      <Image
        src="/images/sijou-bathousali.jpg"
        alt="Realistic sunlit illustration of a traditional Bodo Bathousali altar with a lush Sijou tree surrounded by a circular woven bamboo Bera fence"
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="object-cover object-center"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#1D1636]/75 via-transparent to-[#1D1636]/20"
        aria-hidden="true"
      />

      {/* Five Elements Floating Pills */}
      {elements.map((el) => (
        <span
          key={el.label}
          className={`hidden sm:inline-flex absolute ${el.pos} rounded-full bg-[#FFFDF7]/92 backdrop-blur-sm border border-[#F5B700] px-3 py-1 text-[10px] font-extrabold tracking-widest text-[#1D1636] shadow-md`}
        >
          {el.label}
        </span>
      ))}

      {/* Bottom Caption Strip */}
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl bg-[#FFFDF7]/95 backdrop-blur-sm px-4 py-2.5 border border-[#1D1636]/15 shadow-lg">
        <div>
          <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#C81D25] uppercase">
            Bathousali · Sacred Altar
          </p>
          <p className="text-xs font-extrabold text-[#1D1636]">
            Sijou Tree, Bamboo Bera &amp; 5 Bandw Rings
          </p>
        </div>
        <span className="text-[11px] font-bold text-[#0F5132] shrink-0">
          #ISupportHornFreeKokrajhar
        </span>
      </div>
    </div>
  );
}
