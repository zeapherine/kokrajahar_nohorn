"use client";

import { useState } from "react";

import type { Sentiment } from "@/db/schema";
import { SENTIMENT_OPTIONS } from "@/lib/submissions";

import { saveRef } from "./myRefs";
import { SubmittedCard } from "./SubmittedCard";

const field =
  "mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/20";

export function FeedbackForm() {
  const [sentiment, setSentiment] = useState<Sentiment | null>(null);
  const [message, setMessage] = useState("");
  const [area, setArea] = useState("");
  const [name, setName] = useState("");
  const [showName, setShowName] = useState(true);
  const [contact, setContact] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [doneRef, setDoneRef] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    if (!sentiment) return setError("Tell us how it's going first.");
    if (message.trim().length < 5) return setError("Please write a little more.");
    setError("");
    setSubmitting(true);

    const body = new FormData();
    body.set("kind", "feedback");
    body.set("sentiment", sentiment);
    body.set("message", message);
    body.set("area", area);
    body.set("name", name);
    body.set("showName", showName ? "true" : "false");
    const c = contact.trim();
    if (c.includes("@")) body.set("email", c);
    else body.set("phone", c);
    body.set("website", String(new FormData(e.currentTarget).get("website") ?? ""));

    try {
      const res = await fetch("/api/submissions", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { ref?: string; error?: string };
      if (!res.ok || !data.ref) throw new Error(data.error ?? "Could not send right now. Please try again.");
      saveRef({ ref: data.ref, kind: "feedback", label: "Feedback", at: new Date().toISOString() });
      setDoneRef(data.ref);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (doneRef) {
    return (
      <SubmittedCard
        refCode={doneRef}
        title="Thank you for speaking up!"
        body="Officials read every message. Respectful feedback is shared on the community wall after a quick review."
        onAnother={() => {
          setSentiment(null);
          setMessage("");
          setArea("");
          setDoneRef(null);
        }}
      />
    );
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-2xl bg-white border border-stone-200/90 p-5 shadow-sm space-y-4">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div>
        <p className="text-sm font-bold" id="mood-label">How is horn free Kokrajhar going for you?</p>
        <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-labelledby="mood-label">
          {SENTIMENT_OPTIONS.map((s) => {
            const selected = sentiment === s.value;
            return (
              <button
                key={s.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setSentiment(s.value)}
                className={`rounded-xl py-3 text-center ring-1 ring-inset transition ${
                  selected ? "bg-[#0F5132] text-white ring-[#0F5132] shadow" : "bg-[#FFFDF7] ring-stone-200 hover:ring-[#0F5132]/40"
                }`}
              >
                <span className="block text-2xl" aria-hidden="true">{s.icon}</span>
                <span className="mt-0.5 block text-xs font-bold">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <label className="block text-sm font-semibold">
        Your thoughts
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          maxLength={1500}
          placeholder="What's changed on your street? What could be better?"
          className={field}
        />
      </label>

      <label className="block text-sm font-semibold">
        Area <span className="font-normal text-stone-500">(optional)</span>
        <input value={area} onChange={(e) => setArea(e.target.value)} maxLength={140} placeholder="e.g. Babupara, Kokrajhar" className={field} />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Your name <span className="font-normal text-stone-500">(optional)</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" className={field} />
        </label>
        <label className="block text-sm font-semibold">
          Phone or email <span className="font-normal text-stone-500">(optional, private)</span>
          <input value={contact} onChange={(e) => setContact(e.target.value)} maxLength={120} autoComplete="email" className={field} />
        </label>
      </div>
      {name.trim() && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={showName} onChange={(e) => setShowName(e.target.checked)} className="h-4 w-4 accent-[#0F5132]" />
          Show my name on the community wall
        </label>
      )}

      {error && <p role="alert" className="rounded-xl bg-[#C81D25]/10 px-4 py-3 text-sm font-semibold text-[#C81D25]">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-[#0F5132] px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-[#0b3f27] disabled:opacity-70"
      >
        {submitting ? "Sending…" : "Share feedback"}
      </button>
    </form>
  );
}
