import type { Metadata } from "next";
import Link from "next/link";

import { PublicShell } from "@/components/PublicShell";
import { VolunteerForm } from "@/components/public/VolunteerForm";

export const metadata: Metadata = {
  title: "Volunteer",
  description:
    "Volunteer for a horn free Kokrajhar. Be a junction ambassador, visit schools and colleges, put up No Horn signs, help at events or share the story online. Register in two minutes.",
  alternates: { canonical: "/volunteer" },
  openGraph: {
    title: "Volunteer for a horn free Kokrajhar",
    description: "Be the calm at the junction. Register to volunteer with Kokrajhar Municipal Board and Mijing Youth Foundation.",
    url: "/volunteer",
  },
};

const PROMISES = [
  { icon: "🧭", title: "You choose how", body: "Streets, schools, signs, events or online." },
  { icon: "🕰️", title: "Hours that suit you", body: "Mornings, evenings or weekends." },
  { icon: "🏘️", title: "Close to home", body: "Help in your own ward, with neighbours." },
];

export default function VolunteerPage() {
  return (
    <PublicShell current="/volunteer">
      <div className="bg-boro-weave">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <span className="inline-block rounded-full bg-[#F5B700] px-3 py-1 text-xs font-bold text-[#1D1636]">Join the movement</span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">Be the calm at the junction</h1>
          <p className="mt-2 font-serif italic text-stone-700">
            A quieter Kokrajhar is built by neighbours, not notices. Give a few hours and help your town set the standard.
          </p>

          <ul className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
            {PROMISES.map((p) => (
              <li key={p.title} className="rounded-xl bg-white/80 border border-stone-200/90 px-2.5 py-3 sm:p-4 text-center shadow-sm">
                <span className="text-xl sm:text-2xl" aria-hidden="true">{p.icon}</span>
                <p className="mt-1 text-xs sm:text-sm font-extrabold leading-tight text-[#0F5132]">{p.title}</p>
                <p className="mt-0.5 hidden sm:block text-xs text-stone-600">{p.body}</p>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <VolunteerForm />
          </div>

          <p className="mt-8 text-center text-sm text-stone-600">
            Can&apos;t give time right now?{" "}
            <Link href="/#join" className="font-semibold text-[#0F5132] underline underline-offset-2">
              Show your support
            </Link>{" "}
            and drive quietly.
          </p>
        </div>
      </div>
    </PublicShell>
  );
}
