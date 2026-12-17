import Link from "next/link";
import { Suspense } from "react";

import { logout } from "@/app/portal/actions";
import { LogoutIcon, UserIcon } from "@/components/portal/icons";
import { PortalNav } from "@/components/portal/PortalNav";
import { ToastProvider } from "@/components/portal/Toast";
import { getCurrentOfficial } from "@/lib/auth/session";
import { getVolunteerSummary, inboxCounts } from "@/lib/portal/data";

function CountBadge({ value }: { value: number }) {
  if (!value) return null;
  return (
    <span className="inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-[#F5B700] px-1.5 text-[11px] font-bold text-[#1D1636]">
      {value > 99 ? "99+" : value}
      <span className="sr-only"> new</span>
    </span>
  );
}

async function InboxBadge() {
  const official = await getCurrentOfficial();
  if (!official || official.mustChangePassword) return null;
  const { counts } = await inboxCounts({ kind: "all", wallQueue: false, q: "" });
  return <CountBadge value={counts.new ?? 0} />;
}

async function VolunteerBadge() {
  const official = await getCurrentOfficial();
  if (!official || official.mustChangePassword) return null;
  const { counts } = await getVolunteerSummary();
  return <CountBadge value={counts.new ?? 0} />;
}

async function UserMenu() {
  const official = await getCurrentOfficial();
  if (!official) return null;
  return (
    <div className="flex items-center gap-2">
      <Link
        href="/portal/account"
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-white/10"
        title="Your account"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F5B700] text-xs font-extrabold text-[#1D1636]">
          {official.name
            .split(/\s+/)
            .map((p) => p[0])
            .slice(0, 2)
            .join("")
            .toUpperCase()}
        </span>
        <span className="hidden lg:block min-w-0 leading-tight">
          <span className="block truncate text-sm font-semibold">{official.name}</span>
          <span className="block text-[11px] text-white/65 capitalize">{official.role}</span>
        </span>
      </Link>
      <form action={logout}>
        <button
          type="submit"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-white/80 hover:bg-white/10 hover:text-white"
          title="Sign out"
        >
          <LogoutIcon />
          <span className="sr-only">Sign out</span>
        </button>
      </form>
    </div>
  );
}

export default function PortalAppLayout({ children }: LayoutProps<"/portal">) {
  return (
    <ToastProvider>
    <div className="min-h-dvh bg-[#FAF8F0] text-[#1D1636]">
      <PortalNav
        badges={{
          "/portal/inbox": (
            <Suspense>
              <InboxBadge />
            </Suspense>
          ),
          "/portal/volunteers": (
            <Suspense>
              <VolunteerBadge />
            </Suspense>
          ),
        }}
        userMenu={
          <Suspense fallback={<UserIcon className="text-white/60" />}>
            <UserMenu />
          </Suspense>
        }
      />
      <div className="lg:pl-60 pb-20 lg:pb-0">{children}</div>
    </div>
    </ToastProvider>
  );
}
