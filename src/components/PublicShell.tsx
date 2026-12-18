import type { ReactNode } from "react";

import { SiteHeader, type SiteSection } from "./SiteHeader";
import { SocialLinks } from "@/components/SocialLinks";

const FOOTER_DIAMOND_BG = `url("data:image/svg+xml,%3Csvg width='28' height='20' viewBox='0 0 28 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpolygon points='14,2 22,10 14,18 6,10' fill='%23F5B700'/%3E%3Cpolygon points='14,6 18,10 14,14 10,10' fill='%23C81D25'/%3E%3C/svg%3E")`;

// Header and footer for the public sub-pages (/volunteer, /report, /feedback, /track).
export function PublicShell({ children, current }: { children: ReactNode; current?: SiteSection }) {
  return (
    <div className="min-h-dvh flex flex-col bg-[#FFFDF7] text-[#1D1636]">
      <SiteHeader current={current} />
      <main className="flex-1">{children}</main>
      <footer className="bg-[#0F5132] text-white">
        <div aria-hidden="true" className="h-5 w-full" style={{ backgroundImage: FOOTER_DIAMOND_BG, backgroundRepeat: "repeat-x" }} />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 text-center">
          <p className="text-base font-extrabold tracking-tight">Kokrajhar. Set the standard.</p>
          <p className="mt-2 text-xs text-white/80">
            Kokrajhar Municipal Board · with Mijing Youth Foundation · #ISupportHornFreeKokrajhar
          </p>
          <SocialLinks tone="dark" className="mt-4 justify-center" />
        </div>
      </footer>
    </div>
  );
}
