"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";

import { setWall } from "@/app/portal/actions";
import type { WallState } from "@/db/schema";

import { EyeIcon, EyeOffIcon } from "./icons";
import { useToast } from "./Toast";
import { WallPill } from "./ui";

type Props = { id: number; wall: WallState; displayName: string; nextHref: string; advance: boolean };

export function WallControls({ id, wall, displayName, nextHref, advance }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(wall);

  function change(next: "published" | "hidden") {
    startTransition(async () => {
      setOptimistic(next);
      await setWall(id, next);
      toast({
        message: next === "published" ? "Published on the community wall" : "Hidden from the wall",
        action: {
          label: "Undo",
          onClick: () => startTransition(() => setWall(id, next === "published" ? "hidden" : "published")),
        },
      });
      if (advance) router.push(nextHref, { scroll: false });
    });
  }

  return (
    <div className="rounded-xl border border-stone-200 bg-[#FAF8F0] p-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wide text-stone-500">Community wall</span>
        <WallPill wall={optimistic} />
      </div>
      <p className="mt-1.5 text-xs text-stone-600">
        {optimistic === "published"
          ? "Anyone can read this on /feedback, together with your public replies."
          : optimistic === "pending"
            ? "Publish it if it's respectful and useful to others. Contact details are never shown."
            : "Only officials can see this."}{" "}
        Shown as <strong>{displayName}</strong>.
      </p>
      <div className="mt-2.5 flex gap-2">
        {optimistic !== "published" && (
          <button
            type="button"
            disabled={pending}
            onClick={() => change("published")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5132] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#0b3f27] disabled:opacity-60"
          >
            <EyeIcon width={15} height={15} /> Publish to wall
          </button>
        )}
        {optimistic !== "hidden" && (
          <button
            type="button"
            disabled={pending}
            onClick={() => change("hidden")}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#1D1636] ring-1 ring-inset ring-stone-300 hover:bg-stone-50 disabled:opacity-60"
          >
            <EyeOffIcon width={15} height={15} /> {optimistic === "published" ? "Hide from wall" : "Keep private"}
          </button>
        )}
      </div>
    </div>
  );
}
