import Link from "next/link";
import { Suspense } from "react";

import { fillDays, PledgeBars } from "@/components/portal/PledgeBars";
import { Card, PageHeader, SkeletonBlock, StatusPill, timeAgo } from "@/components/portal/ui";
import { requireOfficial } from "@/lib/auth/session";
import { getOverview, getPledgesPerDay, getVolunteerSummary, requestTime } from "@/lib/portal/data";
import { categoryIcon, categoryLabel, SENTIMENT_OPTIONS } from "@/lib/submissions";

export const metadata = { title: "Overview" };

function greeting(now: number) {
  const hour = Number(
    new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(now)
  );
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

function Tile({
  label,
  value,
  hint,
  href,
  tone = "default",
}: {
  label: string;
  value: number;
  hint?: string;
  href?: string;
  tone?: "default" | "alert";
}) {
  const body = (
    <>
      <p className="text-xs font-semibold text-stone-600">{label}</p>
      <p className={`mt-1 text-3xl font-extrabold tabular-nums ${tone === "alert" && value > 0 ? "text-[#C81D25]" : "text-[#1D1636]"}`}>
        {value.toLocaleString("en-IN")}
      </p>
      {hint && <p className="mt-0.5 text-xs text-stone-500">{hint}</p>}
    </>
  );
  return href ? (
    <Link href={href} className="block rounded-2xl bg-white border border-stone-200/90 shadow-sm p-4 hover:border-[#0F5132]/40 hover:shadow transition">
      {body}
    </Link>
  ) : (
    <Card className="p-4">{body}</Card>
  );
}

async function OverviewContent() {
  const me = await requireOfficial();
  const [overview, pledgeDays, volunteers] = await Promise.all([getOverview(), getPledgesPerDay(30), getVolunteerSummary()]);
  const now = requestTime();
  const { counts } = overview;
  const feedbackTotal = Object.values(overview.sentiments).reduce((a, b) => a + b, 0);

  return (
    <>
      <PageHeader
        title={`${greeting(now)}, ${me.name.split(" ")[0]}`}
        description="Here's what Kokrajhar is telling us about the horn free roads."
      />
      <div className="px-4 sm:px-8 pb-10 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
          <Tile label="New to review" value={counts.new ?? 0} hint="Waiting for a first look" href="/portal/inbox?status=new" />
          <Tile label="Needs action" value={counts.action ?? 0} hint="Open issues" href="/portal/inbox?status=action" tone="alert" />
          <Tile label="Wall approvals" value={overview.wallQueue} hint="Feedback to publish" href="/portal/inbox?view=wall" />
          <Tile label="Resolved" value={overview.resolvedWeek} hint="In the last 7 days" href="/portal/inbox?status=resolved" />
          <Tile
            label="New volunteers"
            value={volunteers.counts.new ?? 0}
            hint={`${volunteers.counts.active ?? 0} active · +${volunteers.week} this week`}
            href="/portal/volunteers"
          />
          <Tile label="Supporters" value={overview.pledgeTotal} hint={`+${overview.pledgeWeek} this week`} href="/portal/pledges" />
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          <Card className="lg:col-span-3">
            <div className="flex items-center justify-between px-5 pt-4 pb-2">
              <h2 className="text-sm font-bold">Needs your attention</h2>
              <Link href="/portal/inbox" className="text-xs font-semibold text-[#0F5132] hover:underline">
                Open inbox →
              </Link>
            </div>
            {overview.attention.length === 0 ? (
              <p className="px-5 pb-6 pt-2 text-sm text-stone-500">All caught up. Nothing new or open right now. 🌿</p>
            ) : (
              <ul className="divide-y divide-stone-100">
                {overview.attention.map((item) => (
                  <li key={item.id}>
                    <Link href={`/portal/inbox?status=${item.status}&id=${item.id}`} className="flex items-start gap-3 px-5 py-3 hover:bg-[#FAF8F0]">
                      <span className="text-lg leading-6" aria-hidden="true">{categoryIcon(item.kind, item.category)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2 text-xs text-stone-500">
                          <span className="font-semibold text-[#1D1636]">{categoryLabel(item.kind, item.category)}</span>
                          {item.area && <span className="truncate">· {item.area}</span>}
                        </span>
                        <span className="mt-0.5 block truncate text-sm">{item.message}</span>
                      </span>
                      <span className="flex flex-col items-end gap-1 shrink-0">
                        <StatusPill status={item.status} />
                        <span className="text-[11px] text-stone-500">{timeAgo(item.createdAt, now)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <div className="lg:col-span-2 space-y-6">
            <Card className="p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-bold">Supporters, last 30 days</h2>
                <span className="text-xs text-stone-500 tabular-nums">
                  {pledgeDays.reduce((s, d) => s + d.value, 0)} new
                </span>
              </div>
              <div className="mt-4">
                <PledgeBars data={fillDays(pledgeDays, 30, now)} />
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="text-sm font-bold">How people feel it&apos;s going</h2>
              <p className="text-xs text-stone-500">From {feedbackTotal} feedback {feedbackTotal === 1 ? "post" : "posts"}</p>
              <ul className="mt-3 grid grid-cols-3 gap-2 text-center">
                {SENTIMENT_OPTIONS.map((s) => {
                  const n = overview.sentiments[s.value] ?? 0;
                  return (
                    <li key={s.value} className="rounded-xl bg-[#FAF8F0] px-2 py-3">
                      <span className="block text-2xl" aria-hidden="true">{s.icon}</span>
                      <span className="block text-lg font-extrabold tabular-nums">{n}</span>
                      <span className="block text-[11px] text-stone-600">
                        {s.label}
                        {feedbackTotal > 0 && <> · {Math.round((n / feedbackTotal) * 100)}%</>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}

export default function OverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="px-4 sm:px-8 pt-8 space-y-6">
          <SkeletonBlock className="h-9 w-72" />
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
            {Array.from({ length: 6 }, (_, i) => (
              <SkeletonBlock key={i} className="h-28" />
            ))}
          </div>
          <SkeletonBlock className="h-72" />
        </div>
      }
    >
      <OverviewContent />
    </Suspense>
  );
}
