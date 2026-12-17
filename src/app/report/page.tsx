import type { Metadata } from "next";
import Link from "next/link";

import { PublicShell } from "@/components/PublicShell";
import { ReportForm } from "@/components/public/ReportForm";

export const metadata: Metadata = {
  title: "Report a road issue",
  description:
    "Tell Kokrajhar Municipal Board about missing No Horn signs, broken posters, noisy spots, parking or crossing problems. Add a photo and a pin on the map.",
  alternates: { canonical: "/report" },
};

export default function ReportPage() {
  return (
    <PublicShell current="/report">
      <div className="bg-boro-weave">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <span className="inline-block rounded-full bg-[#F5B700] px-3 py-1 text-xs font-bold text-[#1D1636]">Help the city help you</span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">Report something on our roads</h1>
          <p className="mt-2 font-serif italic text-stone-700">
            A fallen poster, a noisy junction that needs a No Horn sign, a crossing near a school. You know your street best.
          </p>
          <div className="mt-6">
            <ReportForm />
          </div>
          <p className="mt-8 text-center text-sm text-stone-600">
            Already sent one?{" "}
            <Link href="/track" className="font-semibold text-[#0F5132] underline underline-offset-2">
              Check its status
            </Link>
          </p>
        </div>
      </div>
    </PublicShell>
  );
}
