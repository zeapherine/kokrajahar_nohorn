"use client";

import React, { useSyncExternalStore } from "react";

/** Launch moment: midnight, 1 January 2027, India Standard Time. */
const LAUNCH_AT = Date.parse("2027-01-01T00:00:00+05:30");

// Tick once per second. The snapshot is whole seconds so it stays stable
// between ticks, and the server snapshot is null so the clock is only read
// in the browser (no hydration mismatch, no prerender time read).
function subscribe(onTick: () => void) {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
}
const getNowSeconds = () => Math.floor(Date.now() / 1000);
const getServerNow = () => null;

function splitRemaining(nowSeconds: number) {
  const total = Math.max(0, Math.floor(LAUNCH_AT / 1000) - nowSeconds);
  return {
    total,
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

function Diamond({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" className={className}>
      <polygon points="6,0 12,6 6,12 0,6" fill="#C81D25" />
      <polygon points="6,3 9,6 6,9 3,6" fill="#F5B700" />
    </svg>
  );
}

function Unit({
  value,
  label,
  animate = false,
}: {
  value: string;
  label: string;
  animate?: boolean;
}) {
  return (
    <div className="relative flex flex-col items-center rounded-2xl border border-white/15 bg-[#0F5132]/70 px-2 pt-4 pb-3 shadow-lg backdrop-blur-sm sm:pt-5 sm:pb-4">
      {/* ochre top rule, like a woven border */}
      <span
        aria-hidden="true"
        className="absolute inset-x-4 top-0 h-[3px] rounded-b-full bg-[#F5B700]"
      />
      <span
        key={animate ? value : undefined}
        className={`block font-extrabold tabular-nums leading-none tracking-tight text-[#F5B700] text-4xl sm:text-6xl ${
          animate ? "motion-safe:animate-countdown-tick" : ""
        }`}
      >
        {value}
      </span>
      <span className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/70 sm:text-xs">
        {label}
      </span>
    </div>
  );
}

export function LaunchCountdown() {
  const now = useSyncExternalStore(subscribe, getNowSeconds, getServerNow);
  const r = now === null ? null : splitRemaining(now);
  const launched = r !== null && r.total === 0;

  if (launched) {
    return (
      <div className="rounded-2xl border-2 border-[#F5B700] bg-[#0F5132]/80 px-6 py-6 text-center shadow-xl backdrop-blur-sm">
        <div className="flex items-center justify-center gap-2">
          <Diamond className="h-3 w-3" />
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">
            1 January 2027
          </span>
          <Diamond className="h-3 w-3" />
        </div>
        <p className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Kokrajhar is now <span className="text-[#F5B700]">horn free</span>.
        </p>
        <p className="mt-1 font-serif italic text-sm text-white/85">
          Thank you for keeping our streets quiet.
        </p>
      </div>
    );
  }

  const units = [
    { label: r?.days === 1 ? "Day" : "Days", value: r ? String(r.days) : "--" },
    { label: "Hours", value: r ? pad(r.hours) : "--" },
    { label: "Minutes", value: r ? pad(r.minutes) : "--" },
    { label: "Seconds", value: r ? pad(r.seconds) : "--", animate: true },
  ];

  return (
    <div
      role="timer"
      aria-live="off"
      aria-label={
        r
          ? `${r.days} days, ${r.hours} hours and ${r.minutes} minutes until Kokrajhar goes horn free on 1 January 2027`
          : "Countdown to 1 January 2027"
      }
    >
      <div className="flex items-center gap-3">
        <Diamond className="h-3 w-3 shrink-0" />
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-white/85">
          The quiet begins in
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-[#F5B700]/60 to-transparent" />
      </div>

      <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-3" aria-hidden="true">
        {units.map((u) => (
          <Unit key={u.label} value={u.value} label={u.label} animate={u.animate} />
        ))}
      </div>

      <p className="mt-3 text-xs text-white/70">
        Launch: <span className="font-semibold text-white/90">1 January 2027</span>, 12:00 AM IST
      </p>
    </div>
  );
}
