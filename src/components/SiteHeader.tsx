"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { BrandLogo } from "./BrandLogo";

const LINKS = [
  { href: "/volunteer", label: "Volunteer", icon: "🙋", hint: "Join the crew in your ward" },
  { href: "/report", label: "Report", icon: "📍", hint: "Flag a road issue with a photo" },
  { href: "/feedback", label: "Voices", icon: "💬", hint: "Read and share how it's going" },
  { href: "/track", label: "Track", icon: "🔎", hint: "Check a report's status" },
  { href: "/faq", label: "FAQs", icon: "❓", hint: "Fines, volunteers and more" },
] as const;

export type SiteSection = (typeof LINKS)[number]["href"];

// One header for every public page: links on desktop, a compact menu on phones.
// The page passes its section in, rather than reading the pathname, so the header
// can prerender on dynamic routes like /track/[ref] without a Suspense boundary.
export function SiteHeader({ current }: { current?: SiteSection }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => href === current;

  return (
    <header className="sticky top-0 z-50 w-full bg-[#FFFDF7]/95 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-[67rem] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <BrandLogo size={48} className="w-12 h-12 shrink-0 transition-transform group-hover:scale-105" />
          <span className="font-bold text-sm sm:text-base tracking-tight text-[#0F5132]">Kokrajhar horn free</span>
        </Link>

        <nav aria-label="Main" className="hidden md:flex items-center gap-1 text-sm font-semibold">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`rounded-full px-3 py-1.5 transition-colors ${
                isActive(l.href) ? "bg-[#0F5132]/10 text-[#0F5132]" : "text-[#1D1636]/80 hover:text-[#0F5132]"
              }`}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/#join"
            className="ml-2 inline-flex items-center justify-center rounded-full bg-[#C81D25] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#a6171e] transition-colors"
          >
            I support
          </Link>
        </nav>

        <div className="flex md:hidden items-center gap-1.5">
          <Link
            href="/#join"
            className="inline-flex items-center justify-center rounded-full bg-[#C81D25] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm"
          >
            I support
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="site-menu"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#1D1636] hover:bg-stone-100"
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="md:hidden absolute inset-x-0 top-16 h-dvh z-40 bg-[#1D1636]/30"
          />
          <nav
            id="site-menu"
            aria-label="Main"
            className="md:hidden absolute inset-x-0 top-16 z-50 border-b border-stone-200 bg-[#FFFDF7] px-4 pb-4 pt-2 shadow-lg"
          >
            <ul className="space-y-1">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(l.href) ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 ${
                      isActive(l.href) ? "bg-[#0F5132]/10" : "hover:bg-stone-100"
                    }`}
                  >
                    <span className="text-xl" aria-hidden="true">{l.icon}</span>
                    <span>
                      <span className="block text-sm font-bold text-[#1D1636]">{l.label}</span>
                      <span className="block text-xs text-stone-500">{l.hint}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}
    </header>
  );
}
