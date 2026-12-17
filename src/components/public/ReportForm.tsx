"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import type { LatLng } from "@/components/maps/LocationPicker";
import { REQUEST_CATEGORIES, type RequestCategory } from "@/lib/submissions";

import { preparePhoto } from "./photo";
import { saveRef } from "./myRefs";
import { SubmittedCard } from "./SubmittedCard";

const LocationPicker = dynamic(() => import("@/components/maps/LocationPicker").then((m) => m.LocationPicker), {
  ssr: false,
  loading: () => <div className="h-64 sm:h-72 w-full animate-pulse rounded-xl bg-stone-200/70" />,
});

const field =
  "mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/20";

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

export function ReportForm() {
  const [category, setCategory] = useState<RequestCategory | null>(null);
  const [location, setLocation] = useState<LatLng | null>(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState("");
  const [area, setArea] = useState("");
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [doneRef, setDoneRef] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo.url);
  }, [photo]);

  function useMyLocation() {
    if (!("geolocation" in navigator)) {
      setLocError("Your browser can't share location. Tap the map instead.");
      return;
    }
    setLocating(true);
    setLocError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        setLocError(
          err.code === err.PERMISSION_DENIED
            ? "Location permission was denied. Tap the map to drop a pin instead."
            : "Couldn't find your location. Tap the map to drop a pin instead."
        );
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  }

  async function onPhoto(file: File | undefined) {
    setPhotoError("");
    if (!file) return;
    try {
      const blob = await preparePhoto(file);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch (e) {
      setPhotoError(e instanceof Error ? e.message : "Couldn't use that photo.");
    }
  }

  function reset() {
    setCategory(null);
    setLocation(null);
    setArea("");
    setMessage("");
    setPhoto(null);
    setError("");
    setDoneRef(null);
    topRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    if (!category) return setError("Choose what this is about (step 1).");
    if (!location && !area.trim()) return setError("Drop a pin on the map or describe the place (step 2).");
    if (message.trim().length < 5) return setError("Please describe it in a few words (step 3).");

    setError("");
    setSubmitting(true);
    const body = new FormData();
    body.set("kind", "request");
    body.set("category", category);
    body.set("message", message);
    body.set("area", area);
    if (location) {
      body.set("lat", String(location.lat));
      body.set("lng", String(location.lng));
    }
    body.set("name", name);
    body.set("phone", phone);
    body.set("email", email);
    body.set("website", String(new FormData(e.currentTarget).get("website") ?? ""));
    if (photo) body.set("photo", photo.blob, "photo.jpg");

    try {
      const res = await fetch("/api/submissions", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { ref?: string; error?: string };
      if (!res.ok || !data.ref) throw new Error(data.error ?? "Could not send right now. Please try again.");
      saveRef({
        ref: data.ref,
        kind: "request",
        label: REQUEST_CATEGORIES.find((c) => c.value === category)?.label ?? "Request",
        at: new Date().toISOString(),
      });
      setDoneRef(data.ref);
      topRef.current?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (doneRef) {
    return (
      <div ref={topRef} className="scroll-mt-20">
        <SubmittedCard
          refCode={doneRef}
          title="Thank you! Your request is with the city."
          body="Kokrajhar Municipal Board officials will review it. Use your code to see its status and any reply."
          onAnother={reset}
        />
      </div>
    );
  }

  return (
    <div ref={topRef} className="scroll-mt-20">
    <form onSubmit={submit} noValidate className="space-y-4">
      {/* Honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <Step n={1} title="What is it about?">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5" role="radiogroup" aria-label="Category">
          {REQUEST_CATEGORIES.map((c) => {
            const selected = category === c.value;
            return (
              <button
                key={c.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setCategory(c.value)}
                className={`rounded-xl p-3 text-left ring-1 ring-inset transition ${
                  selected ? "bg-[#0F5132] text-white ring-[#0F5132] shadow" : "bg-[#FFFDF7] text-[#1D1636] ring-stone-200 hover:ring-[#0F5132]/40"
                }`}
              >
                <span className="text-2xl" aria-hidden="true">{c.icon}</span>
                <span className="mt-1 block text-sm font-bold leading-tight">{c.label}</span>
                <span className={`mt-0.5 block text-[11px] leading-snug ${selected ? "text-white/80" : "text-stone-500"}`}>{c.hint}</span>
              </button>
            );
          })}
        </div>
      </Step>

      <Step n={2} title="Where is it?" hint="Use your location, or tap the map and drag the pin to the exact spot.">
        <div className="space-y-3">
          <button
            type="button"
            onClick={useMyLocation}
            disabled={locating}
            className="inline-flex items-center gap-2 rounded-full bg-[#1D1636] px-4 py-2 text-sm font-semibold text-white disabled:opacity-70"
          >
            <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <circle cx="12" cy="12" r="7" />
              <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
              <circle cx="12" cy="12" r="1.5" fill="currentColor" />
            </svg>
            {locating ? "Finding you…" : location ? "Use my location again" : "Use my location"}
          </button>
          {locError && <p className="text-xs text-[#C81D25]">{locError}</p>}
          <LocationPicker value={location} onChange={setLocation} />
          {location && (
            <p className="flex items-center justify-between text-xs text-stone-600">
              <span>📍 Pin set ({location.lat.toFixed(5)}, {location.lng.toFixed(5)})</span>
              <button type="button" className="font-semibold text-[#C81D25]" onClick={() => setLocation(null)}>
                Remove pin
              </button>
            </p>
          )}
          <label className="block text-sm font-semibold">
            Landmark or area <span className="font-normal text-stone-500">(helps officials find it)</span>
            <input
              value={area}
              onChange={(e) => setArea(e.target.value)}
              maxLength={140}
              placeholder="e.g. Near Kokrajhar Govt. College gate, JD Road"
              className={field}
            />
          </label>
        </div>
      </Step>

      <Step n={3} title="Tell us more">
        <label className="block text-sm font-semibold">
          What should the city know?
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            maxLength={1500}
            placeholder="e.g. The No Horn poster at the bus stand has fallen down. Buses honk here all morning."
            className={field}
          />
          <span className="mt-1 block text-right text-[11px] font-normal text-stone-400">{message.length}/1500</span>
        </label>
        <div className="mt-2">
          <input ref={fileInput} type="file" accept="image/*" className="sr-only" id="report-photo" onChange={(e) => onPhoto(e.target.files?.[0])} />
          {photo ? (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
              <img src={photo.url} alt="Your photo" className="h-20 w-20 rounded-xl object-cover border border-stone-200" />
              <div className="text-xs">
                <p className="font-semibold text-[#0F5132]">Photo added</p>
                <button type="button" className="mt-1 font-semibold text-[#C81D25]" onClick={() => { setPhoto(null); if (fileInput.current) fileInput.current.value = ""; }}>
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <label
              htmlFor="report-photo"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-stone-300 bg-[#FFFDF7] px-4 py-5 text-sm font-semibold text-stone-600 hover:border-[#0F5132]/50"
            >
              <span className="text-xl" aria-hidden="true">📷</span> Add a photo <span className="font-normal text-stone-400">(optional)</span>
            </label>
          )}
          {photoError && <p className="mt-1.5 text-xs text-[#C81D25]">{photoError}</p>}
        </div>
      </Step>

      <Step n={4} title="How can we reach you?" hint="Optional. Only city officials see this, never the public.">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-semibold sm:col-span-2">
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" className={field} />
          </label>
          <label className="block text-sm font-semibold">
            Phone / WhatsApp
            <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" maxLength={20} autoComplete="tel" placeholder="98xxxxxxxx" className={field} />
          </label>
          <label className="block text-sm font-semibold">
            Email
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" maxLength={120} autoComplete="email" className={field} />
          </label>
        </div>
      </Step>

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
        {submitting ? "Sending…" : "Send to the city"}
      </button>
      <p className="text-center text-xs text-stone-500">
        You&apos;ll get a tracking code to follow what happens next.
      </p>
    </form>
    </div>
  );
}
