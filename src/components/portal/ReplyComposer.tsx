"use client";

import { useState, useTransition } from "react";

import { addReply } from "@/app/portal/actions";

import { GlobeIcon, LockIcon } from "./icons";
import { useToast } from "./Toast";

type Props = { id: number; isResolved: boolean; publicWhere: string };

export function ReplyComposer({ id, isResolved, publicWhere }: Props) {
  const toast = useToast();
  const [mode, setMode] = useState<"public" | "note">("public");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const isPublic = mode === "public";

  function submit(resolve: boolean) {
    setError("");
    // Clear right away (and restore on failure) so nothing typed while saving gets wiped afterwards.
    const text = body;
    setBody("");
    startTransition(async () => {
      const result = await addReply({ id, body: text, isPublic, resolve });
      if (result?.error) {
        setError(result.error);
        setBody((current) => current || text);
        return;
      }
      toast({ message: resolve ? `${isPublic ? "Reply sent" : "Note added"} and marked resolved` : (result?.success ?? "Saved") });
    });
  }

  return (
    <div className={`rounded-2xl border bg-white shadow-sm ${isPublic ? "border-[#0F5132]/30" : "border-[#F5B700]/60"}`}>
      <div className="flex border-b border-stone-200 text-sm font-semibold" role="tablist">
        {(
          [
            ["public", "Public reply", GlobeIcon],
            ["note", "Internal note", LockIcon],
          ] as const
        ).map(([value, label, Icon]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            onClick={() => setMode(value)}
            className={`flex items-center gap-1.5 px-4 py-2.5 -mb-px border-b-2 ${
              mode === value
                ? value === "public"
                  ? "border-[#0F5132] text-[#0F5132]"
                  : "border-[#F5B700] text-[#1D1636]"
                : "border-transparent text-stone-500 hover:text-[#1D1636]"
            }`}
          >
            <Icon width={16} height={16} />
            {label}
          </button>
        ))}
      </div>
      <div className={`p-3 ${isPublic ? "" : "bg-[#F5B700]/[0.07]"}`}>
        <label className="sr-only" htmlFor={`reply-${id}`}>
          {isPublic ? "Public reply" : "Internal note"}
        </label>
        <textarea
          id={`reply-${id}`}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          maxLength={2000}
          placeholder={isPublic ? "Thank them and say what happens next…" : "Visible only to officials. E.g. “Asked PWD for a new sign, follow up Monday.”"}
          className="w-full resize-y rounded-lg border-0 bg-transparent p-1 text-base sm:text-sm outline-none placeholder:text-stone-400"
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-stone-500">
            {isPublic ? `Visible ${publicWhere}. Contact details stay private.` : "Only officials can see notes."}
          </p>
          <div className="flex gap-2">
            {!isResolved && (
              <button
                type="button"
                disabled={pending || !body.trim()}
                onClick={() => submit(true)}
                className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#0F5132] ring-1 ring-inset ring-[#0F5132]/40 hover:bg-[#0F5132]/5 disabled:opacity-50"
              >
                {isPublic ? "Reply & resolve" : "Note & resolve"}
              </button>
            )}
            <button
              type="button"
              disabled={pending || !body.trim()}
              onClick={() => submit(false)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold disabled:opacity-50 ${
                isPublic ? "bg-[#0F5132] text-white hover:bg-[#0b3f27]" : "bg-[#F5B700] text-[#1D1636] hover:bg-[#e2a800]"
              }`}
            >
              {pending ? "Saving…" : isPublic ? "Send reply" : "Add note"}
            </button>
          </div>
        </div>
        {error && <p role="alert" className="mt-2 text-xs text-[#C81D25]">{error}</p>}
      </div>
    </div>
  );
}
