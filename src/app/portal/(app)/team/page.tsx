import { Suspense } from "react";

import { AddOfficialForm, OfficialRowActions } from "@/components/portal/TeamForms";
import { Card, PageHeader, SkeletonBlock } from "@/components/portal/ui";
import { requireOfficial } from "@/lib/auth/session";
import { listOfficials } from "@/lib/portal/data";
import { formatDateTime } from "@/lib/submissions";

export const metadata = { title: "Team" };

async function TeamContent() {
  const me = await requireOfficial();
  const officials = await listOfficials();
  const isAdmin = me.role === "admin";

  return (
    <div className="space-y-6">
      {isAdmin && (
        <Card className="p-5">
          <h2 className="text-sm font-bold">Add a team member</h2>
          <p className="mt-0.5 mb-4 text-xs text-stone-600">
            They get a temporary password to share privately (in person or by phone), and choose their own when they first sign in.
            Admins can also manage the team.
          </p>
          <AddOfficialForm />
        </Card>
      )}
      <Card>
        <ul className="divide-y divide-stone-100">
          {officials.map((o) => (
            <li key={o.id} className={`flex flex-wrap items-start gap-x-4 gap-y-2 px-5 py-4 ${o.active ? "" : "opacity-60"}`}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F5132]/10 text-xs font-extrabold text-[#0F5132]">
                {o.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">
                  {o.name}
                  {o.id === me.id && <span className="font-normal text-stone-500"> (you)</span>}
                </p>
                <p className="text-xs text-stone-500 break-all">{o.email}</p>
                <p className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                  <span className={`rounded-full px-2 py-0.5 font-semibold ${o.role === "admin" ? "bg-[#1D1636] text-white" : "bg-stone-100 text-stone-700"}`}>
                    {o.role === "admin" ? "Admin" : "Official"}
                  </span>
                  {!o.active && <span className="rounded-full bg-stone-200 px-2 py-0.5 font-semibold text-stone-600">Deactivated</span>}
                  {o.active && o.mustChangePassword && (
                    <span className="rounded-full bg-[#F5B700]/25 px-2 py-0.5 font-semibold text-[#1D1636]">Hasn&apos;t set a password yet</span>
                  )}
                  <span className="text-stone-500 py-0.5">
                    {o.lastLoginAt ? `Last signed in ${formatDateTime(o.lastLoginAt)}` : "Never signed in"}
                  </span>
                </p>
              </div>
              {isAdmin && o.id !== me.id && (
                <div className="w-full sm:w-auto sm:max-w-xs">
                  <OfficialRowActions id={o.id} active={o.active} />
                </div>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

export default function TeamPage() {
  return (
    <>
      <PageHeader title="Team" description="Officials who can review feedback and requests. Every action is logged with their name." />
      <div className="px-4 sm:px-8 pb-10">
        <Suspense fallback={<SkeletonBlock className="h-72" />}>
          <TeamContent />
        </Suspense>
      </div>
    </>
  );
}
