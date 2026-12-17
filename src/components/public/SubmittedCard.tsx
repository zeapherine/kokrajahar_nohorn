"use client";

import Link from "next/link";
import { useState } from "react";

export function SubmittedCard({ refCode, title, body, onAnother }: { refCode: string; title: string; body: string; onAnother: () => void }) {
  const [copied, setCopied] = useState(false);
  const trackUrl = `/track/${refCode}`;

  return (
    <div className="rounded-3xl bg-[#0F5132] px-6 py-8 text-center text-white shadow-md">
      <p className="text-4xl" aria-hidden="true">🙏</p>
      <h2 className="mt-3 text-2xl font-extrabold tracking-tight">{title}</h2>
      <p className="mt-2 text-sm text-white/85">{body}</p>
      <div className="mt-6 inline-flex flex-col items-center rounded-2xl bg-[#FFFDF7] px-6 py-4 text-[#1D1636]">
        <span className="text-xs font-semibold text-stone-500">Your tracking code</span>
        <span className="mt-1 font-mono text-2xl font-extrabold tracking-widest">{refCode}</span>
        <button
          type="button"
          className="mt-1 text-xs font-bold text-[#0F5132]"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(`${window.location.origin}${trackUrl}`);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            } catch {}
          }}
        >
          {copied ? "Link copied" : "Copy tracking link"}
        </button>
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href={trackUrl} className="rounded-full bg-[#F5B700] px-5 py-2.5 text-sm font-bold text-[#1D1636] shadow-sm">
          Track it
        </Link>
        <button type="button" onClick={onAnother} className="rounded-full border border-white/60 px-5 py-2.5 text-sm font-semibold">
          Send another
        </button>
      </div>
    </div>
  );
}
