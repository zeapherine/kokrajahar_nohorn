"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";

import {
  AGE_GROUPS,
  VOLUNTEER_AVAILABILITY,
  VOLUNTEER_LANGUAGES,
  VOLUNTEER_ROLES,
} from "@/lib/volunteers";

const STORAGE_KEY = "khf_volunteer_v1";

const field =
  "mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base font-normal outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/20";

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-2xl bg-white border border-stone-200/90 p-5 shadow-sm">
      <legend className="sr-only">{title}</legend>
      <div className="flex items-start gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0F5132] text-xs font-extrabold text-white">{n}</span>
        <div>
          <h2 className="text-base font-extrabold text-[#1D1636]">{title}</h2>
          {hint && <p className="text-xs text-stone-500">{hint}</p>}
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </fieldset>
  );
}

function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`rounded-full px-3.5 py-2 text-sm font-semibold ring-1 ring-inset transition ${
        selected ? "bg-[#0F5132] text-white ring-[#0F5132]" : "bg-[#FFFDF7] text-[#1D1636] ring-stone-300 hover:ring-[#0F5132]/50"
      }`}
    >
      {selected && <span aria-hidden="true">✓ </span>}
      {children}
    </button>
  );
}

function toggle<T>(list: T[], value: T) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

// Whether this device already registered: read after hydration so the server render stays static.
function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}
function readRegisteredName() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function VolunteerForm() {
  const storedName = useSyncExternalStore(subscribe, readRegisteredName, () => null);
  const [doneName, setDoneName] = useState<string | null>(null);
  const [registerAnother, setRegisterAnother] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [ageGroup, setAgeGroup] = useState("");
  const [area, setArea] = useState("");
  const [roles, setRoles] = useState<string[]>([]);
  const [availability, setAvailability] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [organisation, setOrganisation] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const finishedName = doneName ?? (registerAnother ? null : storedName);

  function startOver() {
    setName("");
    setPhone("");
    setEmail("");
    setAgeGroup("");
    setArea("");
    setRoles([]);
    setAvailability([]);
    setLanguages([]);
    setOrganisation("");
    setMessage("");
    setConsent(false);
    setGuardianConsent(false);
    setError("");
    setDoneName(null);
    setRegisterAnother(true);
    topRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    if (name.trim().length < 2) return setError("Please enter your name (step 1).");
    if (!/^\+?[\d\s-]{10,18}$/.test(phone.trim())) return setError("Please enter a valid phone number (step 1).");
    if (!ageGroup) return setError("Choose your age group (step 1).");
    if (area.trim().length < 2) return setError("Tell us your locality or ward (step 1).");
    if (roles.length === 0) return setError("Pick at least one way to help (step 2).");
    if (availability.length === 0) return setError("Tell us when you're free (step 3).");
    if (ageGroup === "under_18" && !guardianConsent) return setError("Please confirm a parent or guardian knows you're volunteering.");
    if (!consent) return setError("Please agree to be contacted so a coordinator can reach you.");

    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/volunteers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          ageGroup,
          area,
          roles,
          availability,
          languages,
          organisation,
          message,
          consent,
          guardianConsent,
          website: String(new FormData(e.currentTarget).get("website") ?? ""),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Could not register right now. Please try again.");
      const first = name.trim().split(/\s+/)[0];
      try {
        localStorage.setItem(STORAGE_KEY, first);
      } catch {
        // Private mode: the thank-you card still shows.
      }
      setDoneName(first);
      topRef.current?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not register right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (finishedName) {
    return (
      <div ref={topRef} className="scroll-mt-20">
        <div className="rounded-3xl bg-[#0F5132] px-6 py-8 text-center text-white shadow-md">
          <p className="text-4xl" aria-hidden="true">🙌</p>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight">
            Welcome to the crew, {finishedName}!
          </h2>
          <p className="mt-2 text-sm text-white/85">
            You&apos;re registered as a volunteer. A coordinator from Kokrajhar Municipal Board or Mijing Youth Foundation will call or
            WhatsApp you to plan your first shift.
          </p>
          <ol className="mx-auto mt-6 max-w-sm space-y-2 text-left text-sm">
            {[
              "We review your registration",
              "A coordinator calls or WhatsApps you",
              "You join an orientation and pick your shifts",
            ].map((s, i) => (
              <li key={s} className="flex items-start gap-3 rounded-xl bg-white/10 px-3 py-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F5B700] text-xs font-extrabold text-[#1D1636]">{i + 1}</span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/#join" className="rounded-full bg-[#F5B700] px-5 py-2.5 text-sm font-bold text-[#1D1636] shadow-sm">
              Show your support too
            </Link>
            <button type="button" onClick={startOver} className="rounded-full border border-white/60 px-5 py-2.5 text-sm font-semibold">
              Register someone else
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={topRef} className="scroll-mt-20">
      <form onSubmit={submit} noValidate className="space-y-4">
        {/* Honeypot */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

        <Step n={1} title="About you" hint="Only campaign coordinators see this, never the public.">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-semibold sm:col-span-2">
              Full name
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" required className={field} />
            </label>
            <label className="block text-sm font-semibold">
              Phone / WhatsApp
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                type="tel"
                inputMode="tel"
                maxLength={18}
                autoComplete="tel"
                placeholder="98xxxxxxxx"
                required
                className={field}
              />
            </label>
            <label className="block text-sm font-semibold">
              Email <span className="font-normal text-stone-500">(optional)</span>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" maxLength={120} autoComplete="email" className={field} />
            </label>
            <div className="sm:col-span-2">
              <p className="text-sm font-semibold" id="age-label">Age group</p>
              <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-labelledby="age-label">
                {AGE_GROUPS.map((a) => (
                  <button
                    key={a.value}
                    type="button"
                    role="radio"
                    aria-checked={ageGroup === a.value}
                    onClick={() => setAgeGroup(a.value)}
                    className={`rounded-full px-3.5 py-2 text-sm font-semibold ring-1 ring-inset transition ${
                      ageGroup === a.value ? "bg-[#0F5132] text-white ring-[#0F5132]" : "bg-[#FFFDF7] text-[#1D1636] ring-stone-300 hover:ring-[#0F5132]/50"
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
            <label className="block text-sm font-semibold sm:col-span-2">
              Locality or ward
              <input
                value={area}
                onChange={(e) => setArea(e.target.value)}
                maxLength={120}
                placeholder="e.g. Ward 5, Babupara"
                required
                className={field}
              />
            </label>
          </div>
        </Step>

        <Step n={2} title="How would you like to help?" hint="Pick as many as you like.">
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5">
            {VOLUNTEER_ROLES.map((r) => {
              const selected = roles.includes(r.value);
              return (
                <button
                  key={r.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setRoles((list) => toggle(list, r.value))}
                  className={`relative flex items-start gap-3 rounded-xl p-3 text-left ring-1 ring-inset transition ${
                    selected ? "bg-[#0F5132] text-white ring-[#0F5132] shadow" : "bg-[#FFFDF7] text-[#1D1636] ring-stone-200 hover:ring-[#0F5132]/40"
                  }`}
                >
                  <span className="text-2xl leading-none" aria-hidden="true">{r.icon}</span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold leading-tight">{r.label}</span>
                    <span className={`mt-0.5 block text-xs leading-snug ${selected ? "text-white/80" : "text-stone-500"}`}>{r.hint}</span>
                  </span>
                  {selected && (
                    <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#F5B700] text-[11px] font-extrabold text-[#1D1636]" aria-hidden="true">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </Step>

        <Step n={3} title="When are you free?">
          <div className="flex flex-wrap gap-2">
            {VOLUNTEER_AVAILABILITY.map((a) => (
              <Chip key={a.value} selected={availability.includes(a.value)} onClick={() => setAvailability((l) => toggle(l, a.value))}>
                {a.label}
              </Chip>
            ))}
          </div>
          <p className="mt-5 text-sm font-semibold">
            Languages you speak <span className="font-normal text-stone-500">(optional)</span>
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {VOLUNTEER_LANGUAGES.map((l) => (
              <Chip key={l.value} selected={languages.includes(l.value)} onClick={() => setLanguages((list) => toggle(list, l.value))}>
                {l.label}
              </Chip>
            ))}
          </div>
        </Step>

        <Step n={4} title="Anything else?" hint="Optional, but it helps us place you well.">
          <div className="space-y-3">
            <label className="block text-sm font-semibold">
              School, college, club or organisation
              <input
                value={organisation}
                onChange={(e) => setOrganisation(e.target.value)}
                maxLength={120}
                placeholder="e.g. Kokrajhar Govt. College NSS unit"
                className={field}
              />
            </label>
            <label className="block text-sm font-semibold">
              A note for the coordinators
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                maxLength={800}
                placeholder="e.g. I can bring five friends from my hostel on weekends."
                className={field}
              />
              <span className="mt-1 block text-right text-[11px] font-normal text-stone-400">{message.length}/800</span>
            </label>
          </div>
        </Step>

        <div className="space-y-3 rounded-2xl bg-[#F5B700]/15 border border-[#F5B700]/50 p-4 text-sm">
          {ageGroup === "under_18" && (
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={guardianConsent}
                onChange={(e) => setGuardianConsent(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[#0F5132]"
              />
              <span>My parent or guardian knows I&apos;m volunteering and is happy for me to join.</span>
            </label>
          )}
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[#0F5132]"
            />
            <span>
              I agree that Kokrajhar Municipal Board and Mijing Youth Foundation may call or WhatsApp me about volunteering.
            </span>
          </label>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-[#C81D25]/10 px-4 py-3 text-sm font-semibold text-[#C81D25]">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-[#C81D25] px-6 py-3.5 text-base font-bold text-white shadow-md hover:bg-[#a6171e] disabled:opacity-70"
        >
          {submitting ? "Registering…" : "Register as a volunteer"}
        </button>
      </form>
    </div>
  );
}
