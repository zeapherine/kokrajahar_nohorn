"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { BrandLogo } from "@/components/BrandLogo";

import { HomeIcon, InboxIcon, MapIcon, PledgeIcon, TeamIcon, VolunteerIcon } from "./icons";

// Phones get five bottom tabs; Team (rarely used, admin work) is reached from Account there.
const NAV = [
  { href: "/portal", label: "Overview", icon: HomeIcon, mobile: true },
  { href: "/portal/inbox", label: "Inbox", icon: InboxIcon, mobile: true },
  { href: "/portal/volunteers", label: "Volunteers", icon: VolunteerIcon, mobile: true },
  { href: "/portal/map", label: "Map", icon: MapIcon, mobile: true },
  { href: "/portal/pledges", label: "Supporters", icon: PledgeIcon, mobile: true },
  { href: "/portal/team", label: "Team", icon: TeamIcon, mobile: false },
] as const;

type Badges = Partial<Record<(typeof NAV)[number]["href"], ReactNode>>;

function isActive(pathname: string, href: string) {
  return href === "/portal" ? pathname === "/portal" : pathname.startsWith(href);
}

export function PortalNav({ badges, userMenu }: { badges: Badges; userMenu: ReactNode }) {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-60 flex-col bg-[#0F5132] text-white">
        <div className="flex items-center gap-2.5 px-5 h-16 border-b border-white/10">
          <BrandLogo size={44} className="shrink-0 rounded-full bg-cream p-0.5" />
          <div className="leading-tight">
            <p className="text-sm font-bold">Horn free Kokrajhar</p>
            <p className="text-[11px] text-white/65">Officials portal</p>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Portal">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  active ? "bg-[#FFFDF7] text-[#0F5132]" : "text-white/85 hover:bg-white/10"
                }`}
              >
                <Icon />
                <span className="flex-1">{label}</span>
                {badges[href]}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-3">{userMenu}</div>
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-3 h-14 px-4 bg-[#0F5132] text-white">
        <Link href="/portal" className="flex items-center gap-2">
          <BrandLogo size={40} className="rounded-full bg-cream p-0.5" />
          <span className="text-sm font-bold">Officials portal</span>
        </Link>
        {userMenu}
      </header>

      {/* Mobile bottom tabs */}
      <nav
        aria-label="Portal"
        className="lg:hidden fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-stone-200 bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)]"
      >
        {NAV.filter((n) => n.mobile).map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${
                active ? "text-[#0F5132]" : "text-stone-500"
              }`}
            >
              <Icon width={22} height={22} />
              {label}
              {badges[href] && <span className="absolute top-1 left-1/2 ml-2">{badges[href]}</span>}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
