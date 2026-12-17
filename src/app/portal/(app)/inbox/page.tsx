import Link from "next/link";
import { Suspense } from "react";

import { SUBMISSION_STATUSES, type SubmissionKind, type SubmissionStatus } from "@/db/schema";
import { InboxSearch } from "@/components/portal/InboxSearch";
import { SubmissionPanel } from "@/components/portal/SubmissionPanel";
import { InboxIcon } from "@/components/portal/icons";
import { SkeletonBlock, StatusPill, WallPill, timeAgo } from "@/components/portal/ui";
import { requireOfficial } from "@/lib/auth/session";
import { INBOX_PAGE_SIZE, inboxCounts, listInbox, type InboxFilters, requestTime } from "@/lib/portal/data";
import { categoryIcon, categoryLabel, sentimentMeta, STATUS_META, STATUS_ORDER } from "@/lib/submissions";

export const metadata = { title: "Inbox" };

type Params = Record<string, string | string[] | undefined>;

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

function parseFilters(sp: Params): InboxFilters & { id: number | null } {
  const status = first(sp.status);
  const kind = first(sp.kind);
  const wallQueue = first(sp.view) === "wall";
  const id = Number(first(sp.id));
  return {
    // The wall queue spans every status; otherwise default to triaging new items.
    status: wallQueue
      ? "all"
      : status === "all" || (SUBMISSION_STATUSES as readonly string[]).includes(status ?? "")
        ? (status as SubmissionStatus | "all")
        : "new",
    kind: kind === "feedback" || kind === "request" ? (kind as SubmissionKind) : "all",
    wallQueue,
    q: (first(sp.q) ?? "").slice(0, 100),
    page: Math.max(1, Number(first(sp.page)) || 1),
    id: Number.isInteger(id) && id > 0 ? id : null,
  };
}

function hrefWith(f: ReturnType<typeof parseFilters>, patch: Partial<Record<"status" | "kind" | "view" | "q" | "page" | "id", string | null>>) {
  const params = new URLSearchParams();
  const base: Record<string, string | null> = {
    status: f.wallQueue ? null : f.status === "new" ? null : f.status,
    kind: f.kind === "all" ? null : f.kind,
    view: f.wallQueue ? "wall" : null,
    q: f.q || null,
    page: f.page > 1 ? String(f.page) : null,
    id: f.id ? String(f.id) : null,
  };
  for (const [k, v] of Object.entries({ ...base, ...patch })) if (v) params.set(k, v);
  const s = params.toString();
  return `/portal/inbox${s ? `?${s}` : ""}`;
}

async function InboxContent({ searchParams }: { searchParams: Promise<Params> }) {
  await requireOfficial();
  const f = parseFilters(await searchParams);
  const [{ items, total }, { counts, wallQueue }] = await Promise.all([
    listInbox(f),
    inboxCounts({ kind: f.kind, wallQueue: false, q: f.q }),
  ]);
  const now = requestTime();
  const allCount = Object.values(counts).reduce((a, b) => a + (b ?? 0), 0);
  const pages = Math.max(1, Math.ceil(total / INBOX_PAGE_SIZE));

  // After triaging the open item, move on to the next one in the list.
  const index = f.id ? items.findIndex((i) => i.id === f.id) : -1;
  const nextItem = index >= 0 ? (items[index + 1] ?? items[index - 1] ?? null) : null;
  const nextHref = hrefWith(f, { id: nextItem ? String(nextItem.id) : null });

  const tabs: { key: string; label: string; count: number; href: string; active: boolean }[] = [
    ...STATUS_ORDER.map((s) => ({
      key: s,
      label: STATUS_META[s].label,
      count: counts[s] ?? 0,
      href: hrefWith(f, { status: s === "new" ? null : s, view: null, page: null, id: null }),
      active: !f.wallQueue && f.status === s,
    })),
    {
      key: "all",
      label: "All",
      count: allCount,
      href: hrefWith(f, { status: "all", view: null, page: null, id: null }),
      active: !f.wallQueue && f.status === "all",
    },
  ];

  const emptyText = f.q
    ? `Nothing matches “${f.q}”.`
    : f.wallQueue
      ? "No feedback is waiting for the wall."
      : f.status === "new"
        ? "Inbox zero. Every submission has had a first look. 🌿"
        : `Nothing is ${STATUS_META[f.status as SubmissionStatus]?.label.toLowerCase() ?? "here"} right now.`;

  return (
    <div className="lg:flex lg:h-dvh">
      {/* List column */}
      <section className={`${f.id ? "hidden lg:flex" : "flex"} flex-col lg:w-[26rem] xl:w-[30rem] lg:shrink-0 lg:border-r border-stone-200 bg-white lg:h-dvh`}>
        <div className="px-4 pt-5 pb-3 space-y-3 border-b border-stone-200">
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-serif text-2xl font-bold">Inbox</h1>
            <div className="flex rounded-full bg-stone-100 p-0.5 text-xs font-semibold" role="group" aria-label="Type">
              {(["all", "feedback", "request"] as const).map((k) => (
                <Link
                  key={k}
                  href={hrefWith(f, { kind: k === "all" ? null : k, page: null, id: null })}
                  aria-current={f.kind === k ? "true" : undefined}
                  className={`rounded-full px-3 py-1.5 ${f.kind === k ? "bg-white text-[#0F5132] shadow-sm" : "text-stone-600 hover:text-[#1D1636]"}`}
                >
                  {k === "all" ? "All" : k === "feedback" ? "Feedback" : "Requests"}
                </Link>
              ))}
            </div>
          </div>
          <InboxSearch initial={f.q} />
          <nav aria-label="Status" className="-mx-4 px-4 flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {tabs.map((t) => (
              <Link
                key={t.key}
                href={t.href}
                aria-current={t.active ? "page" : undefined}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset transition-colors ${
                  t.active ? "bg-[#0F5132] text-white ring-[#0F5132]" : "bg-white text-stone-700 ring-stone-200 hover:ring-stone-300"
                }`}
              >
                {t.label}
                <span className={`ml-1.5 tabular-nums ${t.active ? "text-white/75" : "text-stone-400"}`}>{t.count}</span>
              </Link>
            ))}
          </nav>
          {(wallQueue > 0 || f.wallQueue) && (
            <Link
              href={f.wallQueue ? hrefWith(f, { view: null, status: null, id: null }) : hrefWith(f, { view: "wall", status: null, page: null, id: null })}
              className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold ${
                f.wallQueue ? "bg-[#1D1636] text-white" : "bg-[#F5B700]/20 text-[#1D1636] hover:bg-[#F5B700]/30"
              }`}
            >
              <span>
                {f.wallQueue ? "Showing feedback waiting for the public wall" : `${wallQueue} feedback ${wallQueue === 1 ? "post is" : "posts are"} waiting for wall approval`}
              </span>
              <span>{f.wallQueue ? "Close ✕" : "Review →"}</span>
            </Link>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="px-6 py-16 text-center text-sm text-stone-500">
              <InboxIcon className="mx-auto mb-3 text-stone-300" width={36} height={36} />
              {emptyText}
            </div>
          ) : (
            <ul className="divide-y divide-stone-100">
              {items.map((item) => {
                const selected = item.id === f.id;
                const mood = sentimentMeta(item.sentiment);
                return (
                  <li key={item.id}>
                    <Link
                      href={hrefWith(f, { id: String(item.id) })}
                      scroll={false}
                      aria-current={selected ? "true" : undefined}
                      className={`block px-4 py-3.5 border-l-[3px] transition-colors ${
                        selected ? "bg-[#0F5132]/[0.06] border-[#0F5132]" : "border-transparent hover:bg-[#FAF8F0]"
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs">
                        <span aria-hidden="true">{mood?.icon ?? categoryIcon(item.kind, item.category)}</span>
                        <span className="font-semibold text-[#1D1636]">{categoryLabel(item.kind, item.category)}</span>
                        {item.hasPhoto && <span className="text-stone-400" title="Has a photo">📷</span>}
                        <span className="ml-auto text-stone-500 shrink-0">{timeAgo(item.createdAt, now)}</span>
                      </div>
                      <p className={`mt-1 text-sm line-clamp-2 ${item.status === "new" ? "font-semibold text-[#1D1636]" : "text-stone-700"}`}>
                        {item.message}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
                        {(f.status === "all" || f.wallQueue) && <StatusPill status={item.status} />}
                        {item.kind === "feedback" && item.wall !== "hidden" && <WallPill wall={item.wall} />}
                        {item.area && <span className="truncate max-w-[14rem]">📍 {item.area}</span>}
                        {item.name && <span className="truncate">· {item.name}</span>}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {pages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 text-xs text-stone-600 border-t border-stone-100">
              {f.page > 1 ? <Link className="font-semibold text-[#0F5132]" href={hrefWith(f, { page: String(f.page - 1), id: null })}>← Newer</Link> : <span />}
              <span>Page {f.page} of {pages}</span>
              {f.page < pages ? <Link className="font-semibold text-[#0F5132]" href={hrefWith(f, { page: String(f.page + 1), id: null })}>Older →</Link> : <span />}
            </div>
          )}
        </div>
      </section>

      {/* Detail column */}
      <section className={`${f.id ? "block" : "hidden lg:flex"} flex-1 lg:h-dvh lg:overflow-y-auto`}>
        {f.id ? (
          <Suspense key={f.id} fallback={<div className="p-8 space-y-4"><SkeletonBlock className="h-8 w-1/2" /><SkeletonBlock className="h-40" /><SkeletonBlock className="h-64" /></div>}>
            <SubmissionPanel id={f.id} backHref={hrefWith(f, { id: null })} nextHref={nextHref} hasNext={nextItem !== null} advanceOnStatus={!f.wallQueue && f.status !== "all"} advanceOnWall={f.wallQueue} />
          </Suspense>
        ) : (
          <div className="m-auto max-w-sm px-6 text-center">
            <p className="text-4xl" aria-hidden="true">📯</p>
            <p className="mt-3 font-serif text-xl font-bold">Pick something to review</p>
            <p className="mt-1 text-sm text-stone-600">
              Mark it as <strong>needs action</strong>, <strong>save it for later</strong>, <strong>resolve</strong> or{" "}
              <strong>dismiss</strong> it. Reply publicly or leave a note for the team.
            </p>
            <p className="mt-4 text-xs text-stone-500">
              Shortcuts: <kbd className="kbd">A</kbd> needs action · <kbd className="kbd">L</kbd> later · <kbd className="kbd">R</kbd> resolve ·{" "}
              <kbd className="kbd">D</kbd> dismiss
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default function InboxPage({ searchParams }: PageProps<"/portal/inbox">) {
  return (
    <Suspense
      fallback={
        <div className="lg:flex lg:h-dvh">
          <div className="lg:w-[26rem] xl:w-[30rem] bg-white lg:border-r border-stone-200 p-4 space-y-3">
            <SkeletonBlock className="h-8 w-32" />
            <SkeletonBlock className="h-10" />
            {Array.from({ length: 6 }, (_, i) => <SkeletonBlock key={i} className="h-20" />)}
          </div>
        </div>
      }
    >
      <InboxContent searchParams={searchParams} />
    </Suspense>
  );
}
