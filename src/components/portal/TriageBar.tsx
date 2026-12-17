"use client";

import { useRouter } from "next/navigation";
import { useEffect, useOptimistic, useTransition } from "react";

import { setStatus } from "@/app/portal/actions";
import type { SubmissionStatus } from "@/db/schema";
import { STATUS_META } from "@/lib/submissions";

import { ArchiveIcon, BookmarkIcon, CheckIcon, FlagIcon, UndoIcon } from "./icons";
import { useToast } from "./Toast";

const ACTIONS = [
  { status: "action", label: "Needs action", icon: FlagIcon, key: "a", active: "bg-[#C81D25] text-white ring-[#C81D25]" },
  { status: "later", label: "Save for later", icon: BookmarkIcon, key: "l", active: "bg-[#1D1636] text-white ring-[#1D1636]" },
  { status: "resolved", label: "Resolve", icon: CheckIcon, key: "r", active: "bg-[#0F5132] text-white ring-[#0F5132]" },
  { status: "dismissed", label: "Dismiss", icon: ArchiveIcon, key: "d", active: "bg-stone-500 text-white ring-stone-500" },
] as const;

type Props = {
  id: number;
  status: SubmissionStatus;
  selfHref: string;
  nextHref: string;
  // True when the current list is filtered by status, so the item leaves the list after a change.
  advance: boolean;
};

export function TriageBar({ id, status, selfHref, nextHref, advance }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(status);

  function change(next: SubmissionStatus) {
    if (next === optimistic || pending) return;
    const previous = optimistic;
    startTransition(async () => {
      setOptimistic(next);
      await setStatus(id, next);
      toast({
        message: next === "new" ? "Moved back to New" : `Marked as ${STATUS_META[next].label.toLowerCase()}`,
        action: {
          label: "Undo",
          onClick: () => {
            startTransition(async () => {
              await setStatus(id, previous);
              router.push(selfHref, { scroll: false });
            });
          },
        },
      });
      if (advance) router.push(nextHref, { scroll: false });
    });
  }

  // Keyboard shortcuts for fast triage on desktop.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.closest("input, textarea, select, [contenteditable=true]"))) return;
      const action = ACTIONS.find((a) => a.key === e.key.toLowerCase());
      if (action) {
        e.preventDefault();
        change(action.status);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="flex flex-wrap items-center gap-2" aria-busy={pending}>
      {ACTIONS.map((a) => {
        const isCurrent = optimistic === a.status;
        const Icon = a.icon;
        return (
          <button
            key={a.status}
            type="button"
            onClick={() => change(a.status)}
            aria-pressed={isCurrent}
            title={`${a.label} (${a.key.toUpperCase()})`}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold ring-1 ring-inset transition-colors ${
              isCurrent ? a.active : "bg-white text-[#1D1636] ring-stone-300 hover:bg-stone-50"
            }`}
          >
            <Icon width={17} height={17} />
            {a.label}
          </button>
        );
      })}
      {optimistic !== "new" && (
        <button
          type="button"
          onClick={() => change("new")}
          className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold text-stone-500 hover:text-[#1D1636]"
        >
          <UndoIcon width={15} height={15} />
          Back to New
        </button>
      )}
    </div>
  );
}
