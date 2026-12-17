import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { PublicShell } from "@/components/PublicShell";
import { FeedbackForm } from "@/components/public/FeedbackForm";
import { getPublicWall } from "@/lib/public-data";
import { formatDate, sentimentMeta } from "@/lib/submissions";

export const metadata: Metadata = {
  title: "Community voices",
  description:
    "How is the horn free town going? Read what Kokrajhar residents say about quieter roads, and share your own feedback with the Municipal Board.",
  alternates: { canonical: "/feedback" },
};

async function Wall({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const sp = await searchParams;
  const page = Math.max(1, Number(Array.isArray(sp.page) ? sp.page[0] : sp.page) || 1);
  let wall: Awaited<ReturnType<typeof getPublicWall>>;
  try {
    wall = await getPublicWall(page);
  } catch (error) {
    console.error("Failed to load wall", error);
    return <p className="text-sm text-stone-500">Couldn&apos;t load the wall right now.</p>;
  }

  if (wall.items.length === 0) {
    return (
      <p className="rounded-2xl border-2 border-dashed border-stone-300 px-6 py-10 text-center text-sm text-stone-500">
        {page === 1 ? "Be the first voice on the wall. 🌱" : "No more posts."}
      </p>
    );
  }

  return (
    <>
      <ul className="space-y-4">
        {wall.items.map((item) => {
          const mood = sentimentMeta(item.sentiment);
          return (
            <li key={item.id} className="rounded-2xl bg-white border border-stone-200/90 p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs text-stone-500">
                {mood && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFDF7] px-2 py-0.5 font-semibold text-[#1D1636] ring-1 ring-stone-200">
                    <span aria-hidden="true">{mood.icon}</span> {mood.label}
                  </span>
                )}
                <span className="ml-auto">{formatDate(item.createdAt)}</span>
              </div>
              <blockquote className="mt-3 whitespace-pre-wrap break-words font-serif text-[15px] leading-relaxed text-stone-800">
                “{item.message}”
              </blockquote>
              <p className="mt-2 text-xs font-semibold text-[#0F5132]">
                — {item.displayName}
                {item.area && <span className="font-normal text-stone-500">, {item.area}</span>}
              </p>
              {item.replies.map((r, i) => (
                <div key={i} className="mt-3 rounded-xl bg-[#0F5132]/[0.07] border-l-4 border-[#0F5132] px-4 py-3">
                  <p className="text-xs font-bold text-[#0F5132]">Kokrajhar Municipal Board replied</p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-stone-800">{r.body}</p>
                </div>
              ))}
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex justify-between text-sm font-semibold">
        {page > 1 ? <Link href={`/feedback?page=${page - 1}#wall`} className="text-[#0F5132]">← Newer</Link> : <span />}
        {wall.hasMore && <Link href={`/feedback?page=${page + 1}#wall`} className="text-[#0F5132]">Older →</Link>}
      </div>
    </>
  );
}

export default function FeedbackPage({ searchParams }: PageProps<"/feedback">) {
  return (
    <PublicShell current="/feedback">
      <div className="bg-boro-weave">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <span className="inline-block rounded-full bg-[#F5B700] px-3 py-1 text-xs font-bold text-[#1D1636]">Your voice matters</span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">Community voices</h1>
          <p className="mt-2 font-serif italic text-stone-700">
            Not just a rule. A movement. Tell the Municipal Board what&apos;s working and what could be better.
          </p>
          <div className="mt-6">
            <FeedbackForm />
          </div>
          <p className="mt-3 text-center text-xs text-stone-500">
            Spotted a specific problem, like a broken sign? <Link href="/report" className="font-semibold text-[#0F5132] underline underline-offset-2">Report it with a photo and map pin</Link>.
          </p>

          <h2 id="wall" className="mt-12 mb-4 scroll-mt-20 text-2xl font-extrabold tracking-tight">What Kokrajhar is saying</h2>
          <Suspense fallback={<div className="space-y-4">{[0, 1, 2].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-stone-200/60" />)}</div>}>
            <Wall searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </PublicShell>
  );
}
