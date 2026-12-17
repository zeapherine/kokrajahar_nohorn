import type { Metadata } from "next";

import { PublicShell } from "@/components/PublicShell";
import { TrackLookup } from "@/components/public/TrackLookup";

export const metadata: Metadata = {
  title: "Track your report",
  robots: { index: false, follow: true },
};

export default function TrackPage() {
  return (
    <PublicShell current="/track">
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-extrabold tracking-tight">Track your report</h1>
        <p className="mt-2 text-sm text-stone-600">Enter the code you got after sending feedback or a request.</p>
        <div className="mt-6">
          <TrackLookup />
        </div>
      </div>
    </PublicShell>
  );
}
