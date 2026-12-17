import Link from "next/link";
import { Suspense } from "react";

import { VOLUNTEER_STATUSES, type VolunteerStatus } from "@/db/schema";
import { DownloadIcon, VolunteerIcon } from "@/components/portal/icons";
import { InboxSearch } from "@/components/portal/InboxSearch";
import { SkeletonBlock, timeAgo } from "@/components/portal/ui";
import { VolunteerPanel } from "@/components/portal/VolunteerPanel";
import { VolunteerStatusPill } from "@/components/portal/VolunteerStatusPill";
import { requireOfficial } from "@/lib/auth/session";
import {
  listVolunteers,
  requestTime,
  volunteerCounts,
  type VolunteerFilters,
  VOLUNTEERS_PAGE_SIZE,
} from "@/lib/portal/data";
import { ageLabel, roleIcon, ROLE_VALUES, VOLUNTEER_ROLES, VOLUNTEER_STATUS_META, VOLUNTEER_STATUS_ORDER } from "@/lib/volunteers";

export const metadata = { title: "Volunteers" };

type Params = Record<string, string | string[] | undefined>;

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

function parseFilters(sp: Params): VolunteerFilters & { id: number | null } {
  const status = first(sp.status);
  const role = first(sp.role);
  const id = Number(first(sp.id));
  return {
    status:
      status === "all" || (VOLUNTEER_STATUSES as readonly string[]).includes(status ?? "")
        ? (status as VolunteerStatus | "all")
        : "new",
    role: role && (ROLE_VALUES as readonly string[]).includes(role) ? role : null,
    q: (first(sp.q) ?? "").slice(0, 100),
    page: Math.max(1, Number(first(sp.page)) || 1),
    id: Number.isInteger(id) && id > 0 ? id : null,
  };
}

type Patch = Partial<Record<"status" | "role" | "q" | "page" | "id", string | null>>;

function hrefWith(f: ReturnType<typeof parseFilters>, patch: Patch) {
  const base: Record<string, string | null> = {
    status: f.status === "new" ? null : f.status,
    role: f.role,
    q: f.q || null,
    page: f.page > 1 ? String(f.page) : null,
    id: f.id ? String(f.id) : null,
  };
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...base, ...patch })) if (v) params.set(k, v);
  const s = params.toString();
  return `/portal/volunteers${s ? `?${s}` : ""}`;
}

async function VolunteersContent({ searchParams }: { searchParams: Promise<Params> }) {
  await requireOfficial();
  const f = parseFilters(await searchParams);
  const [{ items, total }, counts] = await Promise.all([
    listVolunteers(f),
    volunteerCounts({ role: f.role, q: f.q }),
  ]);
  const now = requestTime();
  const allCount = Object.values(counts).reduce((a, b) => a + (b ?? 0), 0);
  const pages = Math.max(1, Math.ceil(total / VOLUNTEERS_PAGE_SIZE));

  const index = f.id ? items.findIndex((i) => i.id === f.id) : -1;
  const nextItem = index >= 0 ? (items[index + 1] ?? items[index - 1] ?? null) : null;
  const nextHref = hrefWith(f, { id: nextItem ? String(nextItem.id) : null });

  const tabs = [
    ...VOLUNTEER_STATUS_ORDER.map((s) => ({
      key: s,
      label: VOLUNTEER_STATUS_META[s].label,
      count: counts[s] ?? 0,
      href: hrefWith(f, { status: s === "new" ? null : s, page: null, id: null }),
      active: f.status === s,
    })),
    { key: "all", label: "All", count: allCount, href: hrefWith(f, { status: "all", page: null, id: null }), active: f.status === "all" },
  ];

  const emptyText = f.q
    ? `Nobody matches “${f.q}”.`
    : f.status === "new"
      ? allCount === 0
        ? "No volunteers yet. Share /volunteer to get the first ones. 🌱"
        : "Everyone new has been contacted. 🌿"
      : `No ${f.status === "all" ? "" : VOLUNTEER_STATUS_META[f.status].label.toLowerCase() + " "}volunteers${f.role ? " for this role" : ""}.`;

  return (
    <div className="lg:flex lg:h-dvh">
      {/* List column */}
      <section className={`${f.id ? "hidden lg:flex" : "flex"} flex-col lg:w-[26rem] xl:w-[30rem] lg:shrink-0 lg:border-r border-stone-200 bg-white lg:h-dvh`}>
        <div className="px-4 pt-5 pb-3 space-y-3 border-b border-stone-200">
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-serif text-2xl font-bold">Volunteers</h1>
            <a
              href="/api/portal/volunteers/export"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ring-stone-300 hover:bg-stone-50"
            >
              <DownloadIcon width={15} height={15} /> CSV
            </a>
          </div>
          <InboxSearch initial={f.q} placeholder="Search name, phone, locality or organisation" />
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
          <nav aria-label="Role" className="-mx-4 px-4 flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <Link
              href={hrefWith(f, { role: null, page: null, id: null })}
              aria-current={!f.role ? "true" : undefined}
              className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${!f.role ? "bg-[#1D1636] text-white" : "bg-stone-100 text-stone-600 hover:text-[#1D1636]"}`}
            >
              Any role
            </Link>
            {VOLUNTEER_ROLES.map((r) => (
              <Link
                key={r.value}
                href={hrefWith(f, { role: f.role === r.value ? null : r.value, page: null, id: null })}
                aria-current={f.role === r.value ? "true" : undefined}
                title={r.label}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  f.role === r.value ? "bg-[#1D1636] text-white" : "bg-stone-100 text-stone-600 hover:text-[#1D1636]"
                }`}
              >
                <span aria-hidden="true">{r.icon}</span> {r.short}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="px-6 py-16 text-center text-sm text-stone-500">
              <VolunteerIcon className="mx-auto mb-3 text-stone-300" width={36} height={36} />
              {emptyText}
            </div>
          ) : (
            <ul className="divide-y divide-stone-100">
              {items.map((item) => {
                const selected = item.id === f.id;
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
                      <div className="flex items-center gap-2">
                        <span className={`truncate text-sm ${item.status === "new" ? "font-bold" : "font-semibold"}`}>{item.name}</span>
                        <span className="text-xs text-stone-500 shrink-0">{ageLabel(item.ageGroup)}</span>
                        <span className="ml-auto text-xs text-stone-500 shrink-0">{timeAgo(item.createdAt, now)}</span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-stone-600">
                        📍 {item.area}
                        {item.organisation && <span className="text-stone-500"> · {item.organisation}</span>}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {f.status === "all" && <VolunteerStatusPill status={item.status} />}
                        <span className="text-sm tracking-wider" title={item.roles.join(", ")}>
                          {item.roles.map((r) => (
                            <span key={r} aria-hidden="true">{roleIcon(r)}</span>
                          ))}
                          <span className="sr-only">{item.roles.length} roles</span>
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {pages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 text-xs text-stone-600 border-t border-stone-100">
              {f.page > 1 ? <Link className="font-semibold text-[#0F5132]" href={hrefWith(f, { page: String(f.page - 1), id: null })}>← Previous</Link> : <span />}
              <span>Page {f.page} of {pages}</span>
              {f.page < pages ? <Link className="font-semibold text-[#0F5132]" href={hrefWith(f, { page: String(f.page + 1), id: null })}>Next →</Link> : <span />}
            </div>
          )}
        </div>
      </section>

      {/* Detail column */}
      <section className={`${f.id ? "block" : "hidden lg:flex"} flex-1 lg:h-dvh lg:overflow-y-auto`}>
        {f.id ? (
          <Suspense key={f.id} fallback={<div className="p-8 space-y-4"><SkeletonBlock className="h-8 w-1/2" /><SkeletonBlock className="h-40" /><SkeletonBlock className="h-64" /></div>}>
            <VolunteerPanel id={f.id} backHref={hrefWith(f, { id: null })} nextHref={nextHref} hasNext={nextItem !== null} advanceOnStatus={f.status !== "all"} />
          </Suspense>
        ) : (
          <div className="m-auto max-w-sm px-6 text-center">
            <p className="text-4xl" aria-hidden="true">🙋</p>
            <p className="mt-3 font-serif text-xl font-bold">Pick a volunteer</p>
            <p className="mt-1 text-sm text-stone-600">
              Call or WhatsApp them, log a note, then mark them <strong>contacted</strong>, <strong>active</strong> or{" "}
              <strong>inactive</strong>.
            </p>
            <p className="mt-4 text-xs text-stone-500">
              Shortcuts: <kbd className="kbd">C</kbd> contacted · <kbd className="kbd">A</kbd> active · <kbd className="kbd">I</kbd> inactive
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default function VolunteersPage({ searchParams }: PageProps<"/portal/volunteers">) {
  return (
    <Suspense
      fallback={
        <div className="lg:flex lg:h-dvh">
          <div className="lg:w-[26rem] xl:w-[30rem] bg-white lg:border-r border-stone-200 p-4 space-y-3">
            <SkeletonBlock className="h-8 w-40" />
            <SkeletonBlock className="h-10" />
            {Array.from({ length: 6 }, (_, i) => <SkeletonBlock key={i} className="h-20" />)}
          </div>
        </div>
      }
    >
      <VolunteersContent searchParams={searchParams} />
    </Suspense>
  );
}
