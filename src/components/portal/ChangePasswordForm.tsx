"use client";

import { useActionState } from "react";

import { changePassword } from "@/app/portal/actions";

const input =
  "mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base sm:text-sm outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/20";

export function ChangePasswordForm({ minLength }: { minLength: number }) {
  const [state, action, pending] = useActionState(changePassword, undefined);
  return (
    <form action={action} className="space-y-3 max-w-sm">
      <label className="block text-sm font-semibold">
        Current password
        <input name="current" type="password" autoComplete="current-password" required className={input} />
      </label>
      <label className="block text-sm font-semibold">
        New password
        <input name="next" type="password" autoComplete="new-password" minLength={minLength} required className={input} />
        <span className="mt-1 block text-xs font-normal text-stone-500">At least {minLength} characters. A short phrase is easy to remember.</span>
      </label>
      <label className="block text-sm font-semibold">
        Confirm new password
        <input name="confirm" type="password" autoComplete="new-password" minLength={minLength} required className={input} />
      </label>
      {state?.error && <p role="alert" className="text-sm text-[#C81D25]">{state.error}</p>}
      {state?.success && <p role="status" className="text-sm text-[#0F5132]">{state.success}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-[#0F5132] px-4 py-2 text-sm font-bold text-white hover:bg-[#0b3f27] disabled:opacity-60"
      >
        {pending ? "Saving…" : "Update password"}
      </button>
    </form>
  );
}
