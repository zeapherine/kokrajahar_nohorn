"use client";

import { useActionState, useState, useTransition } from "react";

import { createOfficial, resetOfficialPassword, setOfficialActive, type FormState } from "@/app/portal/actions";

function TempPassword({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg bg-[#1D1636] px-3 py-2 text-white">
      <code className="font-mono text-sm select-all">{value}</code>
      <button
        type="button"
        className="ml-auto text-xs font-bold text-[#F5B700]"
        onClick={async () => {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

function Result({ state }: { state: FormState }) {
  if (!state) return null;
  if (state.error) return <p role="alert" className="mt-2 text-sm text-[#C81D25]">{state.error}</p>;
  return (
    <div role="status" className="mt-3 rounded-xl bg-[#0F5132]/[0.07] p-3 text-sm text-[#0F5132]">
      {state.success}
      {state.tempPassword && <TempPassword value={state.tempPassword} />}
    </div>
  );
}

const input =
  "mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base sm:text-sm outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/20";

export function AddOfficialForm() {
  const [state, action, pending] = useActionState(createOfficial, undefined);
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_10rem]">
        <label className="block text-sm font-semibold">
          Name
          <input name="name" required maxLength={80} className={input} />
        </label>
        <label className="block text-sm font-semibold">
          Email
          <input name="email" type="email" required className={input} />
        </label>
        <label className="block text-sm font-semibold">
          Role
          <select name="role" defaultValue="official" className={input}>
            <option value="official">Official</option>
            <option value="admin">Admin</option>
          </select>
        </label>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-[#0F5132] px-4 py-2 text-sm font-bold text-white hover:bg-[#0b3f27] disabled:opacity-60"
      >
        {pending ? "Creating…" : "Create account"}
      </button>
      <Result state={state} />
    </form>
  );
}

export function OfficialRowActions({ id, active }: { id: number; active: boolean }) {
  const [state, setState] = useState<FormState>();
  const [pending, startTransition] = useTransition();

  return (
    <div className="text-right">
      <div className="flex justify-end gap-3 text-xs font-semibold">
        {active && (
          <button
            type="button"
            disabled={pending}
            className="text-[#0F5132] hover:underline disabled:opacity-50"
            onClick={() => {
              if (confirm("Reset this password? They'll be signed out everywhere and need the new temporary password.")) {
                startTransition(async () => setState(await resetOfficialPassword(id)));
              }
            }}
          >
            Reset password
          </button>
        )}
        <button
          type="button"
          disabled={pending}
          className={`${active ? "text-[#C81D25]" : "text-[#0F5132]"} hover:underline disabled:opacity-50`}
          onClick={() => {
            if (!active || confirm("Deactivate this account? They'll be signed out and can't sign in until reactivated.")) {
              startTransition(async () => setState(await setOfficialActive(id, !active)));
            }
          }}
        >
          {active ? "Deactivate" : "Reactivate"}
        </button>
      </div>
      <div className="text-left">
        <Result state={state} />
      </div>
    </div>
  );
}
