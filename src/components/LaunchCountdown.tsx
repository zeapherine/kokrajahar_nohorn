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

export function LaunchCountdown() {
  const now = useSyncExternalStore(subscribe, getNowSeconds, getServerNow);
  const r = now === null ? null : splitRemaining(now);
  const strip = "border-t border-white/15 bg-[#1D1636]/70 px-3 py-2.5 text-center text-white backdrop-blur-sm";

  if (r !== null && r.total === 0) {
    return (
      <div className={strip}>
        <p className="text-sm font-bold sm:text-base">
          Kokrajhar is now <span className="text-[#F5B700]">horn free</span>. Thank you for keeping our streets quiet.
        </p>
      </div>
    );
  }

  const units = [
    { label: r?.days === 1 ? "Day" : "Days", value: r ? String(r.days) : "--" },
    { label: "Hrs", value: r ? pad(r.hours) : "--" },
    { label: "Min", value: r ? pad(r.minutes) : "--" },
    { label: "Sec", value: r ? pad(r.seconds) : "--" },
  ];

  return (
    <div
      className={strip}
      role="timer"
      aria-live="off"
      aria-label={
        r
          ? `${r.days} days, ${r.hours} hours and ${r.minutes} minutes until Kokrajhar goes horn free on 1 January 2027`
          : "Countdown to 1 January 2027"
      }
    >
      <div
        aria-hidden="true"
        className="flex flex-col items-center justify-center gap-1 sm:flex-row sm:gap-5"
      >
        <div className="flex items-baseline gap-3 sm:gap-4">
          {units.map((u) => (
            <span key={u.label} className="flex items-baseline gap-1">
              <span className="text-xl font-extrabold tabular-nums text-[#F5B700]">{u.value}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/75">{u.label}</span>
            </span>
          ))}
        </div>
        <span className="text-xs text-white/75">
          Until launch: <span className="font-semibold text-white">1 January 2027</span>, 12:00 AM IST
        </span>
      </div>
    </div>
  );
}
