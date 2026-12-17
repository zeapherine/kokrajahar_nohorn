"use client";

import React, { startTransition, useEffect, useState } from "react";

const PLEDGE_STORAGE_KEY = "horn_free_pledge_v2";
const BASE_SUPPORTER_COUNT = 0;
const PLEDGE_API_URL = "/api/pledges";

export function SupportActions() {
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
      setFormError("Please enter your name to take the pledge.");
      return;
    }
    if (!agreed) {
      setFormError("Please check the pledge box to continue.");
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
        throw new Error(data.error ?? "Failed to save pledge");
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
      setFormError("Could not save your pledge right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSharePledge = async () => {
    if (!pledgedNumber) return;
    const joinUrl = `${window.location.origin}/#join`;
    const text = `I'm Quiet Driver #${pledgedNumber}! I pledge to honk only to prevent danger. #ISupportHornFreeKokrajhar`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Quiet Driver Pledge",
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
    <section id="join" className="py-14 px-4 sm:px-6 bg-[#FFFDF7]">
      <div className="max-w-4xl mx-auto">
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1D1636]">
            Show your support
          </h2>
          <p className="mt-2 font-serif italic text-sm sm:text-base text-stone-600">
            Take the pledge, wear the sticker, volunteer, or share the movement.
          </p>
        </div>

        {/* 4 Support Cards */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <a
            href="#pledge-form"
            className="rounded-xl bg-white border border-stone-200 border-b-4 border-b-[#0F5132] p-5 text-center shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-2xl mb-2">📝</div>
            <h3 className="text-xs font-extrabold tracking-wider text-[#0F5132] uppercase">
              TAKE THE PLEDGE
            </h3>
            <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
              Get your Quiet Driver number below.
            </p>
          </a>

          <div className="rounded-xl bg-white border border-stone-200 border-b-4 border-b-[#C81D25] p-5 text-center shadow-sm">
            <div className="text-2xl mb-2">🔰</div>
            <h3 className="text-xs font-extrabold tracking-wider text-[#0F5132] uppercase">
              WEAR THE STICKER
            </h3>
            <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
              Peel it. Wear it with pride.
            </p>
          </div>

          <div className="rounded-xl bg-white border border-stone-200 border-b-4 border-b-[#F5B700] p-5 text-center shadow-sm">
            <div className="text-2xl mb-2">🙋</div>
            <h3 className="text-xs font-extrabold tracking-wider text-[#0F5132] uppercase">
              VOLUNTEER
            </h3>
            <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
              Join the youth network at your school or college.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyTag}
            className="rounded-xl bg-white border border-stone-200 border-b-4 border-b-[#0F5132] p-5 text-center shadow-sm hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="text-2xl mb-2">#️⃣</div>
            <h3 className="text-xs font-extrabold tracking-wider text-[#0F5132] uppercase">
              SHARE THE TAG
            </h3>
            <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
              {copiedTag
                ? "Copied #ISupportHornFreeKokrajhar!"
                : "Post with #ISupportHornFreeKokrajhar."}
            </p>
          </button>
        </div>

        {/* Pledge Form */}
        <form
          id="pledge-form"
          onSubmit={handlePledge}
          className="mt-10 max-w-xl mx-auto space-y-4"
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
            className={`w-full rounded-full py-3 text-sm font-bold text-white shadow-sm transition-colors ${
              pledgedNumber !== null
                ? "bg-[#0F5132] cursor-default"
                : isSubmitting
                  ? "bg-[#C81D25]/70 cursor-wait"
                  : "bg-[#C81D25] hover:bg-[#a6171e] cursor-pointer"
            }`}
          >
            {pledgedNumber !== null
              ? "Pledge recorded ✓"
              : isSubmitting
                ? "Saving pledge..."
                : "Take the pledge"}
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
        </form>

        {/* Counter */}
        <div className="mt-10 text-center">
          <span className="inline-block rounded-full bg-[#0F5132] px-6 py-2 text-sm sm:text-base font-bold text-white shadow-sm">
            #ISupportHornFreeKokrajhar
          </span>
          <div className="mt-3 text-5xl sm:text-6xl font-extrabold tracking-tight text-[#C81D25]">
            {supporterCount}
          </div>
          <p className="mt-1.5 text-xs sm:text-sm text-stone-600">
            Launching January 2027. Be among the first to support.
          </p>

          {/* Socials */}
          <div className="mt-6 flex items-center justify-center gap-3">
            <a
              href="https://www.facebook.com/hornFreeKokrajhar/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Horn-Free Kokrajhar on Facebook"
              className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-[#1D1636] shadow-sm hover:border-[#0F5132] hover:text-[#0F5132] transition-colors"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
              </svg>
              Facebook
            </a>
            <a
              href="#"
              aria-label="Follow Horn-Free Kokrajhar on Instagram"
              className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-[#1D1636] shadow-sm hover:border-[#0F5132] hover:text-[#0F5132] transition-colors"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5a4.25 4.25 0 0 0 4.25-4.25v-8.5A4.25 4.25 0 0 0 16.25 3.5h-8.5zm4.25 3.25a5.25 5.25 0 1 1 0 10.5 5.25 5.25 0 0 1 0-10.5zm0 1.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5zm5.5-2.1a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2z" />
              </svg>
              Instagram
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
