import Link from "next/link";

import type { VolunteerStatus } from "@/db/schema";
import { requireOfficial } from "@/lib/auth/session";
import { getVolunteerDetail, requestTime, type VolunteerDetail } from "@/lib/portal/data";
import { formatDateTime } from "@/lib/submissions";
import {
  ageLabel,
  availabilityLabel,
  languageLabel,
  roleIcon,
  roleLabel,
  VOLUNTEER_STATUS_META,
  whatsappLink,
} from "@/lib/volunteers";

import { ArrowLeftIcon, MailIcon, PhoneIcon } from "./icons";
import { Card, timeAgo } from "./ui";
import { VolunteerNoteComposer } from "./VolunteerNoteComposer";
import { VolunteerStatusBar } from "./VolunteerStatusBar";
import { VolunteerStatusPill } from "./VolunteerStatusPill";

type Props = { id: number; backHref: string; nextHref: string; hasNext: boolean; advanceOnStatus: boolean };

function eventText(e: VolunteerDetail["events"][number]) {
  const who = e.officialName ?? "A former official";
  if (e.type === "status") {
    const to = e.toValue as VolunteerStatus;
    return to === "new" ? `${who} moved this back to New` : `${who} marked as ${VOLUNTEER_STATUS_META[to]?.label.toLowerCase() ?? to}`;
  }
  return who;
}

function Tags({ values, label }: { values: string[]; label: (v: string) => string }) {
  if (values.length === 0) return <span className="text-stone-400">Not given</span>;
  return (
    <span className="flex flex-wrap gap-1.5">
      {values.map((v) => (
        <span key={v} className="rounded-full bg-[#FAF8F0] px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ring-stone-200">
          {label(v)}
        </span>
      ))}
    </span>
  );
}

export async function VolunteerPanel({ id, backHref, nextHref, hasNext, advanceOnStatus }: Props) {
  const [detail, me] = await Promise.all([getVolunteerDetail(id), requireOfficial()]);
  const now = requestTime();

  if (!detail) {
    return (
      <div className="p-8 text-center text-sm text-stone-500">
        This volunteer isn&apos;t in the list anymore.{" "}
        <Link href={backHref} className="font-semibold text-[#0F5132]">Back to the list</Link>
      </div>
    );
  }

  const { volunteer: v, events, duplicates } = detail;
  const first = v.name.split(/\s+/)[0];
  const greeting = `Hello ${first}, thank you for registering to volunteer for #ISupportHornFreeKokrajhar! This is ${me.name} from the campaign team.`;

  return (
    <article className="pb-10">
      <div className="sticky top-14 lg:top-0 z-20 flex items-center justify-between gap-3 border-b border-stone-200 bg-[#FAF8F0]/95 backdrop-blur px-4 sm:px-6 py-2.5">
        <Link href={backHref} scroll={false} className="lg:hidden inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F5132]">
          <ArrowLeftIcon width={18} height={18} /> Volunteers
        </Link>
        <span className="hidden lg:inline text-xs text-stone-500">Registered {formatDateTime(v.createdAt)}</span>
        {hasNext && (
          <Link href={nextHref} scroll={false} className="text-xs font-semibold text-[#0F5132] hover:underline">
            Next →
          </Link>
        )}
      </div>

      <div className="px-4 sm:px-6 pt-5 space-y-5">
        <header className="space-y-3">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F5B700] text-sm font-extrabold text-[#1D1636]" aria-hidden="true">
              {v.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
            </span>
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold leading-tight break-words">{v.name}</h2>
              <p className="mt-0.5 text-xs text-stone-500">
                {ageLabel(v.ageGroup)} · {v.area} · {timeAgo(v.createdAt, now)}
              </p>
            </div>
            <span className="ml-auto shrink-0"><VolunteerStatusPill status={v.status} /></span>
          </div>

          {/* Contact first: the next step for a new volunteer is almost always a call. */}
          <div className="flex flex-wrap gap-2">
            <a
              href={`tel:${v.phone.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5132] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b3f27]"
            >
              <PhoneIcon width={16} height={16} /> Call {v.phone}
            </a>
            <a
              href={whatsappLink(v.phone, greeting)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0F5132] ring-1 ring-inset ring-[#0F5132]/40 hover:bg-[#0F5132]/5"
            >
              WhatsApp
            </a>
            {v.email && (
              <a
                href={`mailto:${v.email}?subject=${encodeURIComponent("Volunteering for a horn free Kokrajhar")}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#1D1636] ring-1 ring-inset ring-stone-300 hover:bg-stone-50"
              >
                <MailIcon width={16} height={16} /> Email
              </a>
            )}
          </div>

          <VolunteerStatusBar id={v.id} status={v.status} nextHref={nextHref} advance={advanceOnStatus} />
        </header>

        {duplicates.length > 0 && (
          <div className="rounded-xl bg-[#F5B700]/15 border border-[#F5B700]/50 px-4 py-3 text-sm">
            <p className="font-semibold">This phone number registered {duplicates.length + 1} times.</p>
            <ul className="mt-1 space-y-0.5 text-xs text-stone-600">
              {duplicates.map((d) => (
                <li key={d.id}>
                  <Link href={`/portal/volunteers?status=all&id=${d.id}`} className="font-semibold text-[#0F5132] hover:underline">
                    {d.name}
                  </Link>{" "}
                  · {formatDateTime(d.createdAt)}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="space-y-5 min-w-0">
            <Card className="p-5">
              <h3 className="text-xs font-bold uppercase tracking-wide text-stone-500">Wants to help with</h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {v.roles.map((r) => (
                  <li key={r} className="flex items-center gap-2 rounded-xl bg-[#FAF8F0] px-3 py-2 text-sm font-semibold">
                    <span aria-hidden="true">{roleIcon(r)}</span> {roleLabel(r)}
                  </li>
                ))}
              </ul>
              {v.message && (
                <>
                  <h3 className="mt-5 text-xs font-bold uppercase tracking-wide text-stone-500">Their note</h3>
                  <p className="mt-2 whitespace-pre-wrap break-words font-serif text-[15px] leading-relaxed">“{v.message}”</p>
                </>
              )}
            </Card>

            <section aria-label="Activity">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-stone-500">Activity</h3>
              <ol className="relative space-y-3 border-l-2 border-stone-200 pl-5 ml-2">
                <li className="relative">
                  <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-[#F5B700] ring-4 ring-[#FAF8F0]" />
                  <p className="text-xs text-stone-600">
                    Registered on the website<span className="text-stone-400"> · {timeAgo(v.createdAt, now)}</span>
                  </p>
                </li>
                {events.map((e) => (
                  <li key={e.id} className="relative">
                    <span
                      className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full ring-4 ring-[#FAF8F0] ${e.type === "note" ? "bg-[#F5B700]" : "bg-stone-300"}`}
                    />
                    {e.type === "note" ? (
                      <div className="rounded-xl bg-[#F5B700]/12 border border-[#F5B700]/40 px-4 py-3">
                        <p className="text-xs text-stone-600">
                          <strong className="text-[#1D1636]">{eventText(e)}</strong> ·{" "}
                          <span title={formatDateTime(e.createdAt)}>{timeAgo(e.createdAt, now)}</span>
                        </p>
                        <p className="mt-1 whitespace-pre-wrap break-words text-sm">{e.body}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-stone-600">
                        {eventText(e)}
                        <span className="text-stone-400" title={formatDateTime(e.createdAt)}> · {timeAgo(e.createdAt, now)}</span>
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </section>

            <VolunteerNoteComposer id={v.id} isNew={v.status === "new"} />
          </div>

          <aside>
            <Card className="p-4">
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-stone-500">Free</dt>
                  <dd className="mt-1"><Tags values={v.availability} label={availabilityLabel} /></dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-stone-500">Speaks</dt>
                  <dd className="mt-1"><Tags values={v.languages} label={languageLabel} /></dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-stone-500">Locality</dt>
                  <dd className="mt-1 font-semibold">{v.area}</dd>
                </div>
                {v.organisation && (
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-stone-500">Organisation</dt>
                    <dd className="mt-1 font-semibold">{v.organisation}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-stone-500">Age</dt>
                  <dd className="mt-1 font-semibold">
                    {ageLabel(v.ageGroup)}
                    {v.ageGroup === "under_18" && (
                      <span className="mt-1 block text-xs font-normal text-stone-600">
                        {v.guardianConsent ? "✓ Says a parent or guardian knows" : "No guardian confirmation"}
                      </span>
                    )}
                  </dd>
                </div>
                {v.email && (
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-stone-500">Email</dt>
                    <dd className="mt-1 break-all">{v.email}</dd>
                  </div>
                )}
              </dl>
            </Card>
          </aside>
        </div>
      </div>
    </article>
  );
}
