"use client";

import { useRouter } from "next/navigation";
import { useEffect, useOptimistic, useTransition } from "react";

import { setVolunteerStatus } from "@/app/portal/(app)/volunteers/actions";
import type { VolunteerStatus } from "@/db/schema";
import { VOLUNTEER_STATUS_META } from "@/lib/volunteers";

import { ArchiveIcon, CheckIcon, PhoneIcon, UndoIcon } from "./icons";
import { useToast } from "./Toast";

const ACTIONS = [
  { status: "contacted", label: "Contacted", icon: PhoneIcon, key: "c", active: "bg-[#1D1636] text-white ring-[#1D1636]" },
  { status: "active", label: "Make active", icon: CheckIcon, key: "a", active: "bg-[#0F5132] text-white ring-[#0F5132]" },
  { status: "inactive", label: "Inactive", icon: ArchiveIcon, key: "i", active: "bg-stone-500 text-white ring-stone-500" },
] as const;

type Props = {
  id: number;
  status: VolunteerStatus;
  nextHref: string;
  // True when the list is filtered by status, so the volunteer leaves it after a change.
  advance: boolean;
};

export function VolunteerStatusBar({ id, status, nextHref, advance }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(status);

  function change(next: VolunteerStatus) {
    if (next === optimistic || pending) return;
    const previous = optimistic;
    startTransition(async () => {
      setOptimistic(next);
      await setVolunteerStatus(id, next);
      toast({
        message: `Marked as ${VOLUNTEER_STATUS_META[next].label.toLowerCase()}`,
        action: {
          label: "Undo",
          onClick: () => {
            startTransition(async () => {
              await setVolunteerStatus(id, previous);
              router.push(`/portal/volunteers?status=all&id=${id}`, { scroll: false });
            });
          },
        },
      });
      if (advance) router.push(nextHref, { scroll: false });
    });
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable=true]")) return;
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
            {isCurrent && a.status === "active" ? "Active" : a.label}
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
