"use client";

import Link from "next/link";

import React, { startTransition, useEffect, useState } from "react";
import { SocialLinks } from "@/components/SocialLinks";
import { SupportCard } from "@/components/SupportCard";

const PLEDGE_STORAGE_KEY = "horn_free_pledge_v2";
const BASE_SUPPORTER_COUNT = 0;
const PLEDGE_API_URL = "/api/pledges";

// `voices` is rendered on the server and slotted in beside the ways to take part.
export function SupportActions({ voices }: { voices: React.ReactNode }) {
  const [name, setName] = useState("");
  const [driveFor, setDriveFor] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [pledgedNumber, setPledgedNumber] = useState<number | null>(null);
  const [supporterCount, setSupporterCount] = useState(BASE_SUPPORTER_COUNT);
  const [copiedTag, setCopiedTag] = useState(false);
  const [sharedPledge, setSharedPledge] = useState(false);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    try {
      const savedPledge = localStorage.getItem(PLEDGE_STORAGE_KEY);
      if (savedPledge) {
        const parsed = JSON.parse(savedPledge) as {
          name?: string;
          driveFor?: string;
          pledgedNumber?: number;
        };
        if (parsed.name && parsed.pledgedNumber) {
          const { name: savedName, driveFor: savedFor, pledgedNumber: savedNo } = parsed;
          // Restore after mount (localStorage is browser-only); transition keeps it non-blocking.
          startTransition(() => {
            setName(savedName);
            setDriveFor(savedFor ?? "");
            setAgreed(true);
            setPledgedNumber(savedNo);
            setSupporterCount(savedNo);
          });
        }
      }
    } catch {
      // Ignore storage errors in restricted environments
    }

    fetch(PLEDGE_API_URL)
      .then((res) => res.json())
      .then((data: { count?: number }) => {
        if (typeof data.count === "number" && data.count >= BASE_SUPPORTER_COUNT) {
          // Never show fewer supporters than this visitor's own pledge number.
          setSupporterCount((current) => Math.max(current, data.count as number));
        }
      })
      .catch(() => {
        // Keep local/base count if offline or the API is unavailable
      });
  }, []);

  const handlePledge = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const honeypot = String(new FormData(e.currentTarget).get("website") ?? "");
    if (pledgedNumber !== null || isSubmitting) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError("Please enter your name to show your support.");
      return;
    }
    if (!agreed) {
      setFormError("Please check the box to continue.");
      return;
    }

    setFormError("");
    setIsSubmitting(true);

    try {
      const res = await fetch(PLEDGE_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          driveFor: driveFor.trim(),
          website: honeypot,
        }),
      });
      const data = (await res.json()) as { count?: number; error?: string };
      if (!res.ok || data.error || typeof data.count !== "number") {
        throw new Error(data.error ?? "Failed to save support");
      }
      const nextCount = data.count;

      setSupporterCount(nextCount);
      setPledgedNumber(nextCount);

      try {
        localStorage.setItem(
          PLEDGE_STORAGE_KEY,
          JSON.stringify({
            name: trimmedName,
            driveFor: driveFor.trim(),
            pledgedNumber: nextCount,
          })
        );
      } catch {
        // Ignore storage errors
      }
    } catch {
      setFormError("Could not save your support right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSharePledge = async () => {
    if (!pledgedNumber) return;
    const joinUrl = `${window.location.origin}/#join`;
    const text = `I'm Quiet Driver #${pledgedNumber}! I support honking only to prevent danger. #ISupportHornFreeKokrajhar`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Quiet Driver Support",
          text,
          url: joinUrl,
        });
      } else {
        await navigator.clipboard.writeText(`${text} ${joinUrl}`);
        setSharedPledge(true);
        setTimeout(() => setSharedPledge(false), 2000);
      }
    } catch {
      // Ignore share cancellation or clipboard errors
    }
  };

  const handleCopyTag = async () => {
    try {
      await navigator.clipboard.writeText("#ISupportHornFreeKokrajhar");
      setCopiedTag(true);
      setTimeout(() => setCopiedTag(false), 2000);
    } catch {
      // Clipboard may be unavailable in some contexts
    }
  };

  return (
    <section aria-labelledby="participation-heading">
      <div className="bg-[#FFFDF7] px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <h2
            id="participation-heading"
            className="text-center text-xl font-extrabold uppercase tracking-tight text-[#1D1636] sm:text-2xl"
          >
            Citizen participation &amp; testimonials
          </h2>
          <p className="mt-2 text-center font-serif italic text-sm text-stone-600 sm:text-base">
            Show your support, wear the sticker, volunteer, or share the movement.
          </p>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="flex min-w-0 flex-col">
              <h3 className="mb-3 text-base font-extrabold text-[#1D1636]">How you can take part</h3>
        {/* 4 Support Cards */}
        <div className="grid flex-1 grid-cols-2 gap-3">
          <a
            href="#pledge-form"
            className="rounded-xl bg-white border border-stone-200 border-l-4 border-l-[#0F5132] p-4 text-left shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-xl mb-1.5">📝</div>
            <h3 className="text-xs font-extrabold tracking-wider text-[#0F5132] uppercase">
              SHOW YOUR SUPPORT
            </h3>
            <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
              Get your Quiet Driver number below.
            </p>
          </a>

          <div className="rounded-xl bg-white border border-stone-200 border-l-4 border-l-[#C81D25] p-4 text-left shadow-sm">
            <div className="text-xl mb-1.5">🔰</div>
            <h3 className="text-xs font-extrabold tracking-wider text-[#0F5132] uppercase">
              WEAR THE STICKER
            </h3>
            <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
              Peel it. Wear it with pride.
            </p>
          </div>

          <Link
            href="/volunteer"
            className="rounded-xl bg-white border border-stone-200 border-l-4 border-l-[#F5B700] p-4 text-left shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-xl mb-1.5">🙋</div>
            <h3 className="text-xs font-extrabold tracking-wider text-[#0F5132] uppercase">
              VOLUNTEER
            </h3>
            <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
              Join the crew in your ward. <span className="font-semibold text-[#C81D25]">Register →</span>
            </p>
          </Link>

          <button
            type="button"
            onClick={handleCopyTag}
            className="rounded-xl bg-white border border-stone-200 border-l-4 border-l-[#0F5132] p-4 text-left shadow-sm hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="text-xl mb-1.5">#️⃣</div>
            <h3 className="text-xs font-extrabold tracking-wider text-[#0F5132] uppercase">
              SHARE THE TAG
            </h3>
            <p className="mt-1.5 text-xs text-stone-600 leading-relaxed [overflow-wrap:anywhere]">
              {copiedTag
                ? "Copied #ISupportHornFreeKokrajhar!"
                : "Post with #ISupportHornFreeKokrajhar."}
            </p>
          </button>
        </div>
            </div>
            <div className="min-w-0">
              <h3 className="mb-3 text-base font-extrabold text-[#1D1636]">Voices of the citizens</h3>
              {voices}
            </div>
          </div>
        </div>
      </div>

      {/* Counter + pledge. Every "/#join" link lands here, on the form. */}
      <div id="join" className="scroll-mt-16 border-t border-stone-200 bg-white px-4 py-10 sm:px-6">
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2 md:items-center">
          <div className="text-center md:text-left">
            <p className="text-6xl font-extrabold tracking-tight text-[#0F5132] sm:text-7xl">{supporterCount}</p>
            <p className="mt-1 text-base font-extrabold uppercase text-[#1D1636] sm:text-lg">
              Supporters and counting
            </p>
            <p className="mt-1 text-sm text-stone-600">Launching January 2027. Be among the first to support.</p>
            <p className="mt-1 mb-4 break-all text-sm font-bold text-[#C81D25]">#ISupportHornFreeKokrajhar</p>
          {/* Socials */}
          <SocialLinks className="justify-center md:justify-start" />
          </div>

        {/* Pledge Form */}
        <form
          id="pledge-form"
          onSubmit={handlePledge}
          className="space-y-4 rounded-xl border border-stone-200 p-5 shadow-sm scroll-mt-20 bg-white"
        >
          <div>
            <label
              htmlFor="pledge-name"
              className="block text-xs font-semibold text-stone-700 mb-1"
            >
              Your name
            </label>
            <input
              id="pledge-name"
              type="text"
              required
              maxLength={80}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-stone-300 bg-[#FAF8F0] px-3.5 py-2.5 text-sm text-[#1D1636] focus:border-[#0F5132] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="pledge-for"
              className="block text-xs font-semibold text-stone-700 mb-1"
            >
              I drive, ride or walk for...
            </label>
            <input
              id="pledge-for"
              type="text"
              maxLength={120}
              value={driveFor}
              onChange={(e) => setDriveFor(e.target.value)}
              placeholder="a name that matters to you"
              className="w-full rounded-lg border border-stone-300 bg-[#FAF8F0] px-3.5 py-2.5 text-sm text-[#1D1636] placeholder:text-stone-400 focus:border-[#0F5132] focus:outline-none"
            />
          </div>

          {/* Honeypot: hidden from people; bots that fill it are ignored by the API. */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          <label className="flex items-start gap-2.5 text-xs text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 rounded border-stone-300 text-[#0F5132] focus:ring-[#0F5132]"
            />
            <span>
              I will honk only to prevent danger, wait, give way and treat every
              road user with dignity.
            </span>
          </label>

          {formError && (
            <p role="alert" className="text-xs font-medium text-[#C81D25]">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={pledgedNumber !== null || isSubmitting}
            className={`w-full rounded-md py-3 text-sm font-bold text-white shadow-sm transition-colors ${
              pledgedNumber !== null
                ? "bg-[#0F5132] cursor-default"
                : isSubmitting
                  ? "bg-[#C81D25]/70 cursor-wait"
                  : "bg-[#C81D25] hover:bg-[#a6171e] cursor-pointer"
            }`}
          >
            {pledgedNumber !== null
              ? "Support recorded ✓"
              : isSubmitting
                ? "Saving your support..."
                : "Show your support"}
          </button>

          {pledgedNumber && (
            <div
              aria-live="polite"
              className="rounded-xl bg-[#0F5132]/10 border border-[#0F5132]/30 p-3.5 text-center text-xs sm:text-sm font-semibold text-[#0F5132] space-y-2"
            >
              <p>
                Thank you, {name}! You are Quiet Driver #{pledgedNumber}.
              </p>
              <button
                type="button"
                onClick={handleSharePledge}
                className="inline-flex items-center rounded-full bg-[#0F5132] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#0c4128] transition-colors cursor-pointer"
              >
                {sharedPledge ? "Copied share text!" : "Share my Quiet Driver #"}
              </button>
            </div>
          )}

          <SupportCard name={name} setName={setName} badgeNumber={pledgedNumber} />
        </form>
        </div>
      </div>
    </section>
  );
}
