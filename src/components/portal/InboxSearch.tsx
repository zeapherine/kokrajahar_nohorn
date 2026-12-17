"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { SearchIcon } from "./icons";

export function InboxSearch({
  initial,
  placeholder = "Search text, place, name, ref…",
}: {
  initial: string;
  placeholder?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(initial);
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function update(next: string) {
    setValue(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (next.trim()) params.set("q", next.trim());
      else params.delete("q");
      params.delete("page");
      params.delete("id");
      startTransition(() => router.replace(`${pathname}${params.size ? `?${params}` : ""}`, { scroll: false }));
    }, 300);
  }

  return (
    <label className="relative block">
      <span className="sr-only">Search</span>
      <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" width={18} height={18} />
      <input
        type="search"
        value={value}
        onChange={(e) => update(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-stone-200 bg-[#FAF8F0] py-2 pl-9 pr-3 text-base sm:text-sm outline-none focus:border-[#0F5132] focus:bg-white focus:ring-2 focus:ring-[#0F5132]/15"
      />
      {pending && <span className="absolute right-3 top-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-[#0F5132] border-t-transparent animate-spin" />}
    </label>
  );
}
