import React from "react";
import { BrandLogo } from "./BrandLogo";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-[#FDF6E3]/95 backdrop-blur-sm border-b border-[#135029]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-18 flex items-center justify-between gap-4">
        <a
          href="#about"
          className="flex items-center gap-3 group focus:outline-none"
          aria-label="Kokrajhar Horn Free Town Home"
        >
          <BrandLogo size={42} className="transition-transform group-hover:scale-105" />
          <div className="leading-tight">
            <span className="block text-sm sm:text-base font-extrabold tracking-widest text-[#135029]">
              KOKRAJHAR
            </span>
            <span className="block text-[10px] sm:text-xs font-bold tracking-[0.2em] text-[#B9201D]">
              HORN FREE TOWN
            </span>
          </div>
        </a>

        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-8">
          <a
            href="#about"
            className="text-sm font-semibold text-[#1E2923] hover:text-[#135029] transition-colors"
          >
            About
          </a>
          <a
            href="#vision"
            className="text-sm font-semibold text-[#1E2923] hover:text-[#135029] transition-colors"
          >
            Vision
          </a>
          <a
            href="#join"
            className="text-sm font-semibold text-[#1E2923] hover:text-[#135029] transition-colors"
          >
            Join
          </a>
          <a
            href="#contact"
            className="text-sm font-semibold text-[#1E2923] hover:text-[#135029] transition-colors"
          >
            Contact
          </a>
        </nav>

        <a
          href="#join"
          className="inline-flex items-center justify-center rounded-full bg-[#B9201D] hover:bg-[#9B1916] text-[#FDF6E3] px-5 sm:px-7 py-2.5 text-xs sm:text-sm font-bold tracking-widest transition-colors shadow-sm"
        >
          I SUPPORT
        </a>
      </div>
    </header>
  );
}
