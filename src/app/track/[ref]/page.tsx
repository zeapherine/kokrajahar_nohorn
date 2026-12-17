import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PublicShell } from "@/components/PublicShell";
import type { SubmissionStatus } from "@/db/schema";
import { getTracking } from "@/lib/public-data";
import { categoryIcon, categoryLabel, formatDateTime, normalizeRef, REF_PATTERN, STATUS_META } from "@/lib/submissions";

export const metadata: Metadata = {
  title: "Report status",
  robots: { index: false, follow: false },
};

const STEPS = ["Received", "In progress", "Done"] as const;

function stepIndex(status: SubmissionStatus) {
  return status === "new" ? 0 : status === "action" || status === "later" ? 1 : 2;
}

async function Tracking({ params }: { params: Promise<{ ref: string }> }) {
  const ref = normalizeRef(decodeURIComponent((await params).ref));
  if (!REF_PATTERN.test(ref)) notFound();
  const t = await getTracking(ref);
  if (!t) notFound();

  const current = stepIndex(t.status);
  const publicLabel = STATUS_META[t.status].publicLabel;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-stone-200/90 p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="text-3xl" aria-hidden="true">{categoryIcon(t.kind, t.category)}</span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-stone-500">
              <span className="font-mono font-bold text-[#1D1636]">{t.ref}</span> · sent {formatDateTime(t.createdAt)}
            </p>
            <h1 className="mt-0.5 text-xl font-extrabold">{categoryLabel(t.kind, t.category)}</h1>
            {t.area && <p className="text-sm text-stone-600">📍 {t.area}</p>}
          </div>
        </div>
        <p className="mt-4 whitespace-pre-wrap break-words rounded-xl bg-[#FFFDF7] px-4 py-3 text-sm text-stone-700">{t.message}</p>

        <ol className="mt-6 grid grid-cols-3 gap-2" aria-label="Progress">
          {STEPS.map((label, i) => {
            const reached = i <= current;
            const shown = i === current ? (i === 0 ? "Received" : publicLabel) : label;
            return (
              <li key={label} className="text-center" aria-current={i === current ? "step" : undefined}>
                <div className={`h-1.5 rounded-full ${reached ? (t.status === "dismissed" && i === 2 ? "bg-stone-400" : "bg-[#0F5132]") : "bg-stone-200"}`} />
                <p className={`mt-2 text-xs font-semibold ${reached ? "text-[#1D1636]" : "text-stone-400"}`}>{shown}</p>
              </li>
            );
          })}
        </ol>
        {t.kind === "feedback" && t.wall === "published" && (
          <p className="mt-4 text-xs text-[#0F5132]">
            🌿 Your feedback is on the <Link href="/feedback#wall" className="font-semibold underline">community wall</Link>.
          </p>
        )}
      </div>

      <section>
        <h2 className="text-sm font-bold">Updates</h2>
        {t.events.length === 0 ? (
          <p className="mt-2 text-sm text-stone-500">No updates yet. Officials review new submissions regularly.</p>
        ) : (
          <ol className="mt-3 space-y-3">
            {t.events.map((e, i) =>
              e.type === "reply" ? (
                <li key={i} className="rounded-xl bg-[#0F5132]/[0.07] border-l-4 border-[#0F5132] px-4 py-3">
                  <p className="text-xs font-bold text-[#0F5132]">
                    Kokrajhar Municipal Board · <span className="font-normal text-stone-500">{formatDateTime(e.createdAt)}</span>
                  </p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm">{e.body}</p>
                </li>
              ) : (
                <li key={i} className="flex items-center gap-2 px-1 text-xs text-stone-600">
                  <span className={`h-2 w-2 rounded-full ${STATUS_META[e.toValue as SubmissionStatus]?.dot ?? "bg-stone-300"}`} />
                  Status: <strong>{STATUS_META[e.toValue as SubmissionStatus]?.publicLabel ?? e.toValue}</strong>
                  <span className="text-stone-400">· {formatDateTime(e.createdAt)}</span>
                </li>
              )
            )}
          </ol>
        )}
      </section>
    </div>
  );
}

export default function TrackRefPage({ params }: PageProps<"/track/[ref]">) {
  return (
    <PublicShell current="/track">
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-10">
        <Link href="/track" className="text-sm font-semibold text-[#0F5132]">← Track another</Link>
        <div className="mt-4">
          <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-stone-200/60" />}>
            <Tracking params={params} />
          </Suspense>
        </div>
      </div>
    </PublicShell>
  );
}
