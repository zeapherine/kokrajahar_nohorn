import Link from "next/link";
import { Suspense } from "react";

import { DownloadIcon } from "@/components/portal/icons";
import { InboxSearch } from "@/components/portal/InboxSearch";
import { fillDays, PledgeBars } from "@/components/portal/PledgeBars";
import { Card, PageHeader, SkeletonBlock } from "@/components/portal/ui";
import { requireOfficial } from "@/lib/auth/session";
import { getPledgesPerDay, listPledges, PLEDGES_PAGE_SIZE, requestTime } from "@/lib/portal/data";
import { formatDateTime } from "@/lib/submissions";

export const metadata = { title: "Supporters" };

async function PledgesContent({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireOfficial();
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q) ?? "";
  const page = Math.max(1, Number(Array.isArray(sp.page) ? sp.page[0] : sp.page) || 1);
  const [{ rows, total }, perDay] = await Promise.all([listPledges(q, page), getPledgesPerDay(90)]);
  const pages = Math.max(1, Math.ceil(total / PLEDGES_PAGE_SIZE));
  const pageHref = (n: number) => `/portal/pledges?${new URLSearchParams({ ...(q ? { q } : {}), page: String(n) })}`;

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-bold">Supporters per day, last 90 days</h2>
          <span className="text-xs text-stone-500 tabular-nums">{perDay.reduce((s, d) => s + d.value, 0)} in this period</span>
        </div>
        <div className="mt-4">
          <PledgeBars data={fillDays(perDay, 90, requestTime())} />
        </div>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-stone-200">
          <p className="text-sm">
            <strong className="tabular-nums">{total.toLocaleString("en-IN")}</strong> {q ? `matching “${q}”` : "Quiet Drivers"}
          </p>
          <div className="w-full sm:w-72">
            <InboxSearch initial={q} placeholder="Search name, reason or #" />
          </div>
        </div>
        {rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-stone-500">No supporters {q ? "match that search" : "yet"}.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FAF8F0] text-left text-xs font-semibold text-stone-600">
                <tr>
                  <th className="px-4 py-2.5 w-24">Driver #</th>
                  <th className="px-4 py-2.5">Name</th>
                  <th className="px-4 py-2.5 hidden sm:table-cell">Drives quietly for</th>
                  <th className="px-4 py-2.5 text-right">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-2.5 font-mono text-xs text-stone-500">#{r.id}</td>
                    <td className="px-4 py-2.5 font-semibold">
                      {r.name}
                      {r.driveFor && <span className="block sm:hidden text-xs font-normal text-stone-500">for {r.driveFor}</span>}
                    </td>
                    <td className="px-4 py-2.5 hidden sm:table-cell text-stone-600">{r.driveFor || "—"}</td>
                    <td className="px-4 py-2.5 text-right text-xs text-stone-500 whitespace-nowrap">{formatDateTime(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 text-xs text-stone-600 border-t border-stone-100">
            {page > 1 ? <Link className="font-semibold text-[#0F5132]" href={pageHref(page - 1)}>← Newer</Link> : <span />}
            <span>Page {page} of {pages}</span>
            {page < pages ? <Link className="font-semibold text-[#0F5132]" href={pageHref(page + 1)}>Older →</Link> : <span />}
          </div>
        )}
      </Card>
    </div>
  );
}

export default function PledgesPage({ searchParams }: PageProps<"/portal/pledges">) {
  return (
    <>
      <PageHeader
        title="Supporters"
        description="Everyone who has promised to honk only to prevent danger."
        actions={
          <a
            href="/api/pledges/export"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-inset ring-stone-300 hover:bg-stone-50"
          >
            <DownloadIcon width={17} height={17} /> Download CSV
          </a>
        }
      />
      <div className="px-4 sm:px-8 pb-10">
        <Suspense fallback={<div className="space-y-6"><SkeletonBlock className="h-56" /><SkeletonBlock className="h-96" /></div>}>
          <PledgesContent searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}
