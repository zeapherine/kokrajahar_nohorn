"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";

import { login } from "@/app/portal/actions";

export function LoginForm() {
  const next = useSearchParams().get("next") ?? "";
  const [state, action, pending] = useActionState(login, undefined);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="block">
        <span className="text-sm font-semibold text-[#1D1636]">Email</span>
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/20"
        />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-[#1D1636]">Password</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/20"
        />
      </label>
      {state?.error && (
        <p role="alert" className="rounded-lg bg-[#C81D25]/8 px-3 py-2 text-sm text-[#C81D25]">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-[#0F5132] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#0b3f27] disabled:opacity-60 transition-colors"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
