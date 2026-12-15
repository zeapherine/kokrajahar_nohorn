import React from "react";
import { BrandLogo } from "./BrandLogo";
import { ParrowMegonIcon } from "./BodoMotifs";

export function Navbar() {
  const links = [
    { href: "#about", label: "Story" },
    { href: "#vision", label: "Vision" },
    { href: "#join", label: "Pledge" },
    { href: "#contact", label: "Contact" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#FFFDF7]/95 backdrop-blur-md border-b-2 border-[#F5B700] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <a
          href="#about"
          className="flex items-center gap-3 group focus:outline-none"
          aria-label="Kokrajhar Horn Free Town Home"
        >
          <BrandLogo size={40} className="transition-transform group-hover:scale-105" />
          <div className="leading-tight">
            <span className="block text-sm sm:text-base font-extrabold tracking-widest text-[#1D1636]">
              KOKRAJHAR
            </span>
            <span className="block text-[10px] font-bold tracking-[0.22em] text-[#C81D25]">
              HORN FREE TOWN
            </span>
          </div>
        </a>

        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-4">
          {links.map((item, idx) => (
            <React.Fragment key={item.href}>
              <a
                href={item.href}
                className="px-2 py-1 text-sm font-semibold text-[#1D1636]/85 hover:text-[#C81D25] transition-colors"
              >
                {item.label}
              </a>
              {idx < links.length - 1 && (
                <ParrowMegonIcon className="w-3.5 h-3.5 opacity-80" />
              )}
            </React.Fragment>
          ))}
        </nav>

        <a
          href="#join"
          className="inline-flex items-center justify-center rounded-full bg-[#C81D25] hover:bg-[#A6171E] text-[#FFFDF7] px-5 sm:px-7 py-2 text-xs sm:text-sm font-bold tracking-widest transition-colors shadow-sm"
        >
          I SUPPORT
        </a>
      </div>
    </header>
  );
}
