"use client";

import { useState, useTransition } from "react";

import { addVolunteerNote } from "@/app/portal/(app)/volunteers/actions";

import { LockIcon } from "./icons";
import { useToast } from "./Toast";

export function VolunteerNoteComposer({ id, isNew }: { id: number; isNew: boolean }) {
  const toast = useToast();
  const [body, setBody] = useState("");
  const [markContacted, setMarkContacted] = useState(true);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      const result = await addVolunteerNote({ id, body, markContacted: isNew && markContacted });
      if (result?.error) {
        setError(result.error);
        return;
      }
      setBody("");
      toast({ message: result?.success ?? "Note added" });
    });
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-[#F5B700]/60 bg-white shadow-sm">
      <div className="flex items-center gap-1.5 border-b border-stone-200 px-4 py-2.5 text-sm font-semibold">
        <LockIcon width={16} height={16} /> Team note
        <span className="ml-auto text-xs font-normal text-stone-500">Only officials see this</span>
      </div>
      <div className="p-4 space-y-3">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          maxLength={2000}
          placeholder="e.g. Called on Tuesday. Free on weekends, will bring 3 friends. Added to Ward 5 WhatsApp group."
          className="w-full rounded-xl border border-stone-300 bg-[#FAF8F0] px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#0F5132] focus:bg-white focus:ring-2 focus:ring-[#0F5132]/15"
        />
        {error && <p role="alert" className="text-sm font-semibold text-[#C81D25]">{error}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {isNew ? (
            <label className="flex items-center gap-2 text-xs text-stone-600">
              <input type="checkbox" checked={markContacted} onChange={(e) => setMarkContacted(e.target.checked)} className="h-4 w-4 accent-[#0F5132]" />
              Also mark as contacted
            </label>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={pending || !body.trim()}
            className="rounded-full bg-[#0F5132] px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {pending ? "Saving…" : "Add note"}
          </button>
        </div>
      </div>
    </form>
  );
}
