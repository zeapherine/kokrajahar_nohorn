"use client";

import React from "react";
import { BrandLogo } from "./BrandLogo";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full bg-[#FFFDF7]/95 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <a
          href="#"
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          <BrandLogo className="w-7 h-7 shrink-0 transition-transform group-hover:scale-105" />
          <span className="font-bold text-sm sm:text-base tracking-tight text-[#0F5132]">
            Kokrajhar horn free
          </span>
        </a>

        <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-[#1D1636]/80">
          <a href="#why" className="hover:text-[#0F5132] transition-colors">
            Why
          </a>
          <a href="#messages" className="hover:text-[#0F5132] transition-colors">
            Messages
          </a>
          <a href="#join" className="hover:text-[#0F5132] transition-colors">
            Join
          </a>
          <a href="#play" className="hover:text-[#0F5132] transition-colors">
            Play
          </a>
          <a
            href="#join"
            className="inline-flex items-center justify-center rounded-full bg-[#C81D25] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-[#a6171e] transition-colors"
          >
            I support
          </a>
        </nav>

        <div className="flex sm:hidden items-center gap-2">
          <a
            href="#play"
            className="text-xs font-semibold text-[#0F5132] px-2.5 py-1.5"
          >
            Play
          </a>
          <a
            href="#join"
            className="inline-flex items-center justify-center rounded-full bg-[#C81D25] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm"
          >
            I support
          </a>
        </div>
      </div>
    </header>
  );
}
