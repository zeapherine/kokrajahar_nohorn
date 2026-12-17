"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { normalizeRef, REF_PATTERN } from "@/lib/submissions";

import { loadRefs, type SavedRef } from "./myRefs";

export function TrackLookup() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [mine, setMine] = useState<SavedRef[]>([]);

  useEffect(() => {
    // localStorage is browser-only, so read it after mount.
    const refs = loadRefs();
    if (refs.length) queueMicrotask(() => setMine(refs));
  }, []);

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const ref = normalizeRef(value.trim());
          if (!REF_PATTERN.test(ref)) {
            setError("Codes look like K7QM-2XPA (8 letters and numbers).");
            return;
          }
          router.push(`/track/${ref}`);
        }}
        className="rounded-2xl bg-white border border-stone-200/90 p-5 shadow-sm"
      >
        <label className="block text-sm font-bold" htmlFor="ref">
          Tracking code
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="ref"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="K7QM-2XPA"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 font-mono text-base uppercase tracking-wider outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/20"
          />
          <button type="submit" className="rounded-full bg-[#0F5132] px-5 text-sm font-bold text-white">
            Check
          </button>
        </div>
        {error && <p className="mt-2 text-xs text-[#C81D25]">{error}</p>}
      </form>

      {mine.length > 0 && (
        <div>
          <h2 className="text-sm font-bold">Sent from this phone</h2>
          <ul className="mt-2 divide-y divide-stone-200 rounded-2xl bg-white border border-stone-200/90 shadow-sm">
            {mine.map((r) => (
              <li key={r.ref}>
                <Link href={`/track/${r.ref}`} className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-[#FFFDF7]">
                  <span>
                    <span className="font-semibold">{r.label}</span>
                    <span className="block text-xs text-stone-500">
                      {new Date(r.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </span>
                  </span>
                  <span className="font-mono text-xs font-bold text-[#0F5132]">{r.ref} →</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
