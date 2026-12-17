import Link from "next/link";

import { LocationPreview } from "@/components/maps/LocationPreview";
import type { SubmissionStatus } from "@/db/schema";
import { getSubmissionDetail, type SubmissionDetail, requestTime } from "@/lib/portal/data";
import {
  categoryIcon,
  categoryLabel,
  formatDateTime,
  sentimentMeta,
  STATUS_META,
} from "@/lib/submissions";

import { ArrowLeftIcon, CameraIcon, MailIcon, PhoneIcon } from "./icons";
import { ReplyComposer } from "./ReplyComposer";
import { TriageBar } from "./TriageBar";
import { Card, StatusPill, timeAgo } from "./ui";
import { WallControls } from "./WallControls";

type Props = {
  id: number;
  backHref: string;
  nextHref: string;
  hasNext: boolean;
  advanceOnStatus: boolean;
  advanceOnWall: boolean;
};

function waLink(phone: string) {
  const digits = phone.replace(/\D/g, "");
  // Assume an Indian mobile when no country code is given.
  return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`;
}

function eventText(e: SubmissionDetail["events"][number]) {
  const who = e.officialName ?? "A former official";
  if (e.type === "status") {
    const to = e.toValue as SubmissionStatus;
    return to === "new" ? `${who} moved this back to New` : `${who} marked this as ${STATUS_META[to]?.label.toLowerCase() ?? to}`;
  }
  if (e.type === "wall") {
    return e.toValue === "published" ? `${who} published this on the community wall` : `${who} hid this from the wall`;
  }
  return who;
}

export async function SubmissionPanel({ id, backHref, nextHref, hasNext, advanceOnStatus, advanceOnWall }: Props) {
  const detail = await getSubmissionDetail(id);
  const now = requestTime();

  if (!detail) {
    return (
      <div className="p-8 text-center text-sm text-stone-500">
        This item doesn&apos;t exist anymore.{" "}
        <Link href={backHref} className="font-semibold text-[#0F5132]">Back to the list</Link>
      </div>
    );
  }

  const { submission: s, events } = detail;
  const mood = sentimentMeta(s.sentiment);
  const selfHref = `/portal/inbox?status=all&id=${s.id}`;
  const displayName = s.showName && s.name ? s.name : "A Kokrajhar resident";
  const hasContact = Boolean(s.name || s.phone || s.email);

  return (
    <article className="pb-10">
      <div className="sticky top-14 lg:top-0 z-20 flex items-center justify-between gap-3 border-b border-stone-200 bg-[#FAF8F0]/95 backdrop-blur px-4 sm:px-6 py-2.5">
        <Link href={backHref} scroll={false} className="lg:hidden inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F5132]">
          <ArrowLeftIcon width={18} height={18} /> Inbox
        </Link>
        <span className="hidden lg:inline text-xs text-stone-500">
          Ref <span className="font-mono font-semibold text-[#1D1636]">{s.ref}</span>
        </span>
        <div className="flex items-center gap-3 text-xs font-semibold">
          <Link href={`/track/${s.ref}`} target="_blank" className="text-stone-600 hover:text-[#0F5132]">
            Citizen view ↗
          </Link>
          {hasNext && (
            <Link href={nextHref} scroll={false} className="text-[#0F5132] hover:underline">
              Next →
            </Link>
          )}
        </div>
      </div>

      <div className="px-4 sm:px-6 pt-5 space-y-5">
        <header className="space-y-3">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-stone-200 text-2xl" aria-hidden="true">
              {mood?.icon ?? categoryIcon(s.kind, s.category)}
            </span>
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold leading-tight">
                {categoryLabel(s.kind, s.category)}
                {mood && <span className="font-semibold text-stone-500"> · {mood.label}</span>}
              </h2>
              <p className="mt-0.5 text-xs text-stone-500">
                {s.kind === "request" ? "Request" : "Feedback"} · {formatDateTime(s.createdAt)} ({timeAgo(s.createdAt, now)})
                <span className="lg:hidden"> · <span className="font-mono">{s.ref}</span></span>
              </p>
            </div>
            <span className="ml-auto shrink-0"><StatusPill status={s.status} /></span>
          </div>
          <TriageBar id={s.id} status={s.status} selfHref={selfHref} nextHref={nextHref} advance={advanceOnStatus} />
        </header>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_18rem] xl:items-start">
          <div className="space-y-5 min-w-0 xl:col-start-1">
            <Card className="p-5">
              <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">{s.message}</p>
              {s.hasPhoto && (
                <a href={`/api/portal/photos/${s.id}`} target="_blank" rel="noreferrer" className="mt-4 block group">
                  {/* eslint-disable-next-line @next/next/no-img-element -- private, session-guarded image */}
                  <img
                    src={`/api/portal/photos/${s.id}`}
                    alt="Photo attached by the citizen"
                    className="max-h-96 w-auto rounded-xl border border-stone-200 object-contain group-hover:opacity-95"
                  />
                  <span className="mt-1.5 inline-flex items-center gap-1 text-xs text-stone-500">
                    <CameraIcon width={14} height={14} /> Open full size
                  </span>
                </a>
              )}
            </Card>

            {s.kind === "feedback" && (
              <WallControls id={s.id} wall={s.wall} displayName={displayName} nextHref={nextHref} advance={advanceOnWall} />
            )}
          </div>

          {/* Phones: contact and location right after the message. Desktop: a sidebar beside everything. */}
          <aside className="space-y-4 xl:col-start-2 xl:row-start-1 xl:row-span-2">
            <Card className="p-4">
              <h3 className="text-xs font-bold uppercase tracking-wide text-stone-500">Contact</h3>
              {hasContact ? (
                <dl className="mt-2 space-y-2 text-sm">
                  {s.name && (
                    <div>
                      <dt className="sr-only">Name</dt>
                      <dd className="font-semibold">{s.name}</dd>
                    </div>
                  )}
                  {s.phone && (
                    <div>
                      <dt className="sr-only">Phone</dt>
                      <dd className="flex flex-wrap items-center gap-2">
                        <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 text-[#0F5132] hover:underline">
                          <PhoneIcon width={15} height={15} /> {s.phone}
                        </a>
                        <a href={waLink(s.phone)} target="_blank" rel="noreferrer" className="rounded-full bg-[#0F5132]/10 px-2 py-0.5 text-[11px] font-bold text-[#0F5132]">
                          WhatsApp
                        </a>
                      </dd>
                    </div>
                  )}
                  {s.email && (
                    <div>
                      <dt className="sr-only">Email</dt>
                      <dd>
                        <a href={`mailto:${s.email}?subject=${encodeURIComponent(`Your report ${s.ref}`)}`} className="inline-flex items-center gap-1.5 break-all text-[#0F5132] hover:underline">
                          <MailIcon width={15} height={15} /> {s.email}
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
              ) : (
                <p className="mt-2 text-sm text-stone-500">No contact details left. They can follow up with ref <span className="font-mono">{s.ref}</span>.</p>
              )}
            </Card>

            {(s.area || (s.lat !== null && s.lng !== null)) && (
              <Card className="p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wide text-stone-500">Location</h3>
                {s.area && <p className="text-sm">📍 {s.area}</p>}
                {s.lat !== null && s.lng !== null && (
                  <>
                    <LocationPreview lat={s.lat} lng={s.lng} status={s.status} />
                    <div className="flex flex-wrap gap-3 text-xs font-semibold">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#0F5132] hover:underline"
                      >
                        Open in Google Maps ↗
                      </a>
                      <Link href={`/portal/map?focus=${s.id}`} className="text-stone-600 hover:text-[#0F5132]">
                        See nearby reports
                      </Link>
                    </div>
                  </>
                )}
              </Card>
            )}
          </aside>

          <div className="space-y-5 min-w-0 xl:col-start-1">
            <section aria-label="Activity">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-stone-500">Activity</h3>
              <ol className="relative space-y-3 border-l-2 border-stone-200 pl-5 ml-2">
                <li className="relative">
                  <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-[#F5B700] ring-4 ring-[#FAF8F0]" />
                  <p className="text-xs text-stone-600">
                    Submitted by <strong className="text-[#1D1636]">{s.name || "someone who didn't leave a name"}</strong>
                    <span className="text-stone-400"> · {timeAgo(s.createdAt, now)}</span>
                  </p>
                </li>
                {events.map((e) => (
                  <li key={e.id} className="relative">
                    <span
                      className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full ring-4 ring-[#FAF8F0] ${
                        e.type === "reply" ? "bg-[#0F5132]" : e.type === "note" ? "bg-[#F5B700]" : "bg-stone-300"
                      }`}
                    />
                    {e.type === "reply" || e.type === "note" ? (
                      <div className={`rounded-xl px-4 py-3 ${e.type === "reply" ? "bg-[#0F5132]/[0.07] border border-[#0F5132]/15" : "bg-[#F5B700]/12 border border-[#F5B700]/40"}`}>
                        <p className="text-xs text-stone-600">
                          <strong className="text-[#1D1636]">{eventText(e)}</strong> ·{" "}
                          {e.type === "reply" ? "Public reply" : "Internal note"} ·{" "}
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

            <ReplyComposer
              id={s.id}
              isResolved={s.status === "resolved"}
              publicWhere={
                s.kind === "feedback" ? `on the tracking page (${s.ref}) and on the wall if published` : `on the tracking page (${s.ref})`
              }
            />
          </div>

        </div>
      </div>
    </article>
  );
}
