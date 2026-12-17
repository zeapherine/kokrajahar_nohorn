import Link from "next/link";
import { Suspense } from "react";

import { ChangePasswordForm } from "@/components/portal/ChangePasswordForm";
import { Card, PageHeader, SkeletonBlock } from "@/components/portal/ui";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/password";
import { requireOfficial } from "@/lib/auth/session";

export const metadata = { title: "Account" };

async function AccountContent() {
  const me = await requireOfficial({ allowPasswordChange: true });
  return (
    <div className="space-y-6">
      {me.mustChangePassword && (
        <div className="rounded-2xl bg-[#F5B700]/20 border border-[#F5B700]/60 p-4 text-sm">
          <p className="font-bold">Welcome, {me.name.split(" ")[0]}! 🌿</p>
          <p className="mt-0.5 text-stone-700">
            You signed in with a temporary password. Choose your own to continue to the portal.
          </p>
        </div>
      )}
      <Card className="p-5">
        <dl className="grid gap-3 sm:grid-cols-3 text-sm">
          <div>
            <dt className="text-xs text-stone-500">Name</dt>
            <dd className="font-semibold">{me.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-stone-500">Email</dt>
            <dd className="font-semibold break-all">{me.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-stone-500">Role</dt>
            <dd className="font-semibold">{me.role === "admin" ? "Admin" : "Official"}</dd>
          </div>
        </dl>
      </Card>
      {/* The Team tab is not in the phone bottom bar, so link to it from here. */}
      {!me.mustChangePassword && (
        <Link
          href="/portal/team"
          className="lg:hidden flex items-center justify-between rounded-2xl bg-white border border-stone-200/90 shadow-sm px-5 py-4 text-sm font-semibold hover:border-[#0F5132]/40"
        >
          <span>
            Team
            <span className="block text-xs font-normal text-stone-500">
              {me.role === "admin" ? "Add officials, reset passwords" : "See who has portal access"}
            </span>
          </span>
          <span className="text-[#0F5132]">→</span>
        </Link>
      )}
      <Card className="p-5">
        <h2 className="mb-4 text-sm font-bold">{me.mustChangePassword ? "Choose your password" : "Change password"}</h2>
        <ChangePasswordForm minLength={MIN_PASSWORD_LENGTH} />
      </Card>
    </div>
  );
}

export default function AccountPage() {
  return (
    <>
      <PageHeader title="Your account" />
      <div className="px-4 sm:px-8 pb-10 max-w-3xl">
        <Suspense fallback={<SkeletonBlock className="h-72" />}>
          <AccountContent />
        </Suspense>
      </div>
    </>
  );
}
