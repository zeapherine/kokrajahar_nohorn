"use client";

import React, { useEffect, useState } from "react";

const PLEDGE_STORAGE_KEY = "horn_free_pledge_v1";
const CHALLENGE_STORAGE_KEY = "horn_free_quiet_log_v1";
const BASE_SUPPORTER_COUNT = 0;
const PLEDGE_SCRIPT_URL = process.env.NEXT_PUBLIC_PLEDGE_SCRIPT_URL ?? "";

type QuietEntry = { day: number; date: string };

const DAILY_PROMPTS = [
  "Let pedestrians cross without honking.",
  "Wait 3 extra seconds before touching the horn.",
  "Give way to cyclists and e-rickshaws with patience.",
  "Keep school and hospital zones completely quiet.",
  "Use your brakes and eyes, not your horn.",
  "Stay calm in traffic—your patience sets the tone.",
  "Celebrate 7 quiet days and inspire another driver.",
];

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function SupportActions() {
  const [name, setName] = useState("");
  const [driveFor, setDriveFor] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [pledgedNumber, setPledgedNumber] = useState<number | null>(null);
  const [supporterCount, setSupporterCount] = useState(BASE_SUPPORTER_COUNT);
  const [quietLog, setQuietLog] = useState<QuietEntry[]>([]);
  const [todayKey, setTodayKey] = useState("");
  const [copiedTag, setCopiedTag] = useState(false);
  const [sharedPledge, setSharedPledge] = useState(false);
  const [sharedStreak, setSharedStreak] = useState(false);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setTodayKey(getTodayKey());
    try {
      const savedPledge = localStorage.getItem(PLEDGE_STORAGE_KEY);
      if (savedPledge) {
        const parsed = JSON.parse(savedPledge) as {
          name?: string;
          driveFor?: string;
          pledgedNumber?: number;
        };
        if (parsed.name && parsed.pledgedNumber) {
          setName(parsed.name);
          setDriveFor(parsed.driveFor ?? "");
          setAgreed(true);
          setPledgedNumber(parsed.pledgedNumber);
          setSupporterCount(parsed.pledgedNumber);
        }
      }

      const savedLog = localStorage.getItem(CHALLENGE_STORAGE_KEY);
      if (savedLog) {
        const parsedLog = JSON.parse(savedLog);
        if (Array.isArray(parsedLog)) {
          setQuietLog(
            parsedLog.filter(
              (entry): entry is QuietEntry =>
                typeof entry === "object" &&
                entry !== null &&
                typeof entry.day === "number" &&
                typeof entry.date === "string" &&
                entry.day >= 1 &&
                entry.day <= 7
            )
          );
        }
      }
    } catch {
      // Ignore storage errors in restricted environments
    }

    if (PLEDGE_SCRIPT_URL) {
      fetch(PLEDGE_SCRIPT_URL)
        .then((res) => res.json())
        .then((data: { count?: number }) => {
          if (typeof data.count === "number" && data.count >= BASE_SUPPORTER_COUNT) {
            setSupporterCount(data.count);
          }
        })
        .catch(() => {
          // Keep local/base count if offline or script unavailable
        });
    }
  }, []);

  const handlePledge = async (e: React.FormEvent) => {
    e.preventDefault();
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
      let nextCount = supporterCount + 1;

      if (PLEDGE_SCRIPT_URL) {
        const res = await fetch(PLEDGE_SCRIPT_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            name: trimmedName,
            driveFor: driveFor.trim(),
          }),
        });
        if (!res.ok) {
          throw new Error("Failed to save pledge");
        }
        const data = (await res.json()) as { count?: number; error?: string };
        if (data.error) {
          throw new Error(data.error);
        }
        if (typeof data.count === "number") {
          nextCount = data.count;
        }
      }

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

  const completedCount = quietLog.length;
  const checkedInToday =
    todayKey !== "" && quietLog.some((entry) => entry.date === todayKey);
  const nextAvailableDay =
    todayKey !== "" && completedCount < 7 && !checkedInToday
      ? completedCount + 1
      : null;

  const handleCheckInDay = (day: number) => {
    if (day !== nextAvailableDay) return;
    const nextLog = [...quietLog, { day, date: todayKey }];
    setQuietLog(nextLog);
    try {
      localStorage.setItem(CHALLENGE_STORAGE_KEY, JSON.stringify(nextLog));
    } catch {
      // Ignore storage errors
    }
  };

  const resetChallenge = () => {
    setQuietLog([]);
    try {
      localStorage.removeItem(CHALLENGE_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const canvasToPngFile = (
    canvas: HTMLCanvasElement,
    filename: string
  ): Promise<File | null> =>
    new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          resolve(null);
          return;
        }
        resolve(new File([blob], filename, { type: "image/png" }));
      }, "image/png");
    });

  const shareImageFile = async (
    file: File,
    title: string,
    text: string
  ): Promise<"shared" | "cancelled" | "unsupported"> => {
    if (
      typeof navigator === "undefined" ||
      typeof navigator.share !== "function" ||
      typeof navigator.canShare !== "function" ||
      !navigator.canShare({ files: [file] })
    ) {
      return "unsupported";
    }
    try {
      await navigator.share({ files: [file], title, text });
      return "shared";
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return "cancelled";
      }
      return "unsupported";
    }
  };

  const isIOS = () => {
    if (typeof navigator === "undefined") return false;
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    );
  };

  const renderStreakCardCanvas = (): HTMLCanvasElement | null => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Background
    ctx.fillStyle = "#FFFDF7";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top accent stripe
    ctx.fillStyle = "#0F5132";
    ctx.fillRect(0, 0, 360, 20);
    ctx.fillStyle = "#C81D25";
    ctx.fillRect(360, 0, 360, 20);
    ctx.fillStyle = "#F5B700";
    ctx.fillRect(720, 0, 360, 20);

    // Hashtag pill
    ctx.fillStyle = "#0F5132";
    ctx.beginPath();
    ctx.roundRect(240, 140, 600, 72, 36);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 30px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("#ISupportHornFreeKokrajhar", 540, 187);

    // Main title
    ctx.fillStyle = "#1D1636";
    ctx.font = "bold 64px sans-serif";
    ctx.fillText("7-Day Quiet Challenge", 540, 340);

    // Progress number
    ctx.fillStyle = "#C81D25";
    ctx.font = "bold 140px sans-serif";
    ctx.fillText(`${completedCount} / 7`, 540, 520);

    ctx.fillStyle = "#1D1636";
    ctx.font = "600 38px sans-serif";
    ctx.fillText(
      completedCount === 7 ? "Quiet Days Complete!" : "Quiet Days Completed",
      540,
      590
    );

    // 7 day circles
    const startX = 180;
    const gap = 120;
    for (let i = 1; i <= 7; i++) {
      const cx = startX + (i - 1) * gap;
      const cy = 740;
      const done = i <= completedCount;

      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.fillStyle = done ? "#0F5132" : "#FFFFFF";
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#0F5132";
      ctx.stroke();

      ctx.fillStyle = done ? "#FFFFFF" : "#0F5132";
      ctx.font = "bold 34px sans-serif";
      ctx.fillText(done ? "✓" : String(i), cx, cy + 12);
    }

    // Quiet Driver badge if pledged
    if (pledgedNumber) {
      ctx.fillStyle = "#0F5132";
      ctx.font = "bold 40px sans-serif";
      ctx.fillText(`Quiet Driver #${pledgedNumber}`, 540, 910);
    }

    // Footer
    ctx.fillStyle = "#57534E";
    ctx.font = "italic 32px serif";
    ctx.fillText("I honk only to prevent danger.", 540, 1140);
    ctx.font = "bold 28px sans-serif";
    ctx.fillStyle = "#0F5132";
    ctx.fillText("Horn-Free Kokrajhar", 540, 1210);

    return canvas;
  };

  const renderPledgeCardCanvas = (
    driverNumber: number,
    driverName: string
  ): HTMLCanvasElement | null => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Background
    ctx.fillStyle = "#FFFDF7";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top accent stripe
    ctx.fillStyle = "#0F5132";
    ctx.fillRect(0, 0, 360, 20);
    ctx.fillStyle = "#C81D25";
    ctx.fillRect(360, 0, 360, 20);
    ctx.fillStyle = "#F5B700";
    ctx.fillRect(720, 0, 360, 20);

    // Hashtag pill
    ctx.fillStyle = "#0F5132";
    ctx.beginPath();
    ctx.roundRect(240, 150, 600, 72, 36);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 30px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("#ISupportHornFreeKokrajhar", 540, 197);

    // Title
    ctx.fillStyle = "#1D1636";
    ctx.font = "bold 56px sans-serif";
    ctx.fillText("Quiet Driver Pledge", 540, 360);

    // Driver number
    ctx.fillStyle = "#C81D25";
    ctx.font = "bold 148px sans-serif";
    ctx.fillText(`#${driverNumber}`, 540, 540);

    // Name
    if (driverName.trim()) {
      ctx.fillStyle = "#1D1636";
      ctx.font = "bold 46px sans-serif";
      ctx.fillText(driverName.trim(), 540, 640);
    }

    // Pledge statement
    ctx.fillStyle = "#0F5132";
    ctx.font = "bold 42px sans-serif";
    ctx.fillText("I pledge to honk only", 540, 820);
    ctx.fillText("to prevent danger.", 540, 880);

    // Footer
    ctx.font = "bold 30px sans-serif";
    ctx.fillStyle = "#0F5132";
    ctx.fillText("Horn-Free Kokrajhar", 540, 1190);

    return canvas;
  };

  const handleShareStreak = async () => {
    if (completedCount === 0) return;
    const driverPart = pledgedNumber ? ` (Quiet Driver #${pledgedNumber})` : "";
    const text =
      completedCount === 7
        ? `I completed all 7 quiet days${driverPart}! Honk only to prevent danger. #ISupportHornFreeKokrajhar`
        : `I'm on Day ${completedCount} of 7 in the Quiet Challenge${driverPart}! #ISupportHornFreeKokrajhar`;

    const canvas = renderStreakCardCanvas();
    if (canvas) {
      const file = await canvasToPngFile(
        canvas,
        `horn-free-day-${completedCount}.png`
      );
      if (file) {
        const result = await shareImageFile(
          file,
          "7-Day Quiet Challenge",
          text
        );
        if (result !== "unsupported") return;
      }
    }

    try {
      if (navigator.share) {
        await navigator.share({
          title: "7-Day Quiet Challenge",
          text,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(`${text} ${window.location.href}`);
        setSharedStreak(true);
        setTimeout(() => setSharedStreak(false), 2000);
      }
    } catch {
      // Ignore share cancellation or clipboard errors
    }
  };

  const handleDownloadStreakCard = async () => {
    if (completedCount === 0) return;
    const canvas = renderStreakCardCanvas();
    if (!canvas) return;

    const filename = `horn-free-day-${completedCount}.png`;
    if (isIOS()) {
      const file = await canvasToPngFile(canvas, filename);
      if (file) {
        const result = await shareImageFile(
          file,
          "Save Streak Card",
          "Tap Save Image to save to Photos."
        );
        if (result !== "unsupported") return;
      }
    }

    const link = document.createElement("a");
    link.download = filename;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handleSharePledge = async () => {
    if (!pledgedNumber) return;
    const text = `I'm Quiet Driver #${pledgedNumber}! I pledge to honk only to prevent danger. #ISupportHornFreeKokrajhar`;

    const canvas = renderPledgeCardCanvas(pledgedNumber, name);
    if (canvas) {
      const file = await canvasToPngFile(
        canvas,
        `horn-free-pledge-${pledgedNumber}.png`
      );
      if (file) {
        const result = await shareImageFile(
          file,
          "Horn-Free Kokrajhar Pledge",
          text
        );
        if (result !== "unsupported") return;
      }
    }

    try {
      if (navigator.share) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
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
              value={driveFor}
              onChange={(e) => setDriveFor(e.target.value)}
              placeholder="a name that matters to you"
              className="w-full rounded-lg border border-stone-300 bg-[#FAF8F0] px-3.5 py-2.5 text-sm text-[#1D1636] placeholder:text-stone-400 focus:border-[#0F5132] focus:outline-none"
            />
          </div>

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

        {/* 7-day quiet challenge */}
        <div className="mt-10 text-center">
          <h3 className="text-sm font-extrabold text-[#1D1636]">
            7-day quiet challenge
          </h3>
          <p className="mt-1 text-xs text-stone-600">
            {completedCount === 7
              ? DAILY_PROMPTS[6]
              : `Day ${nextAvailableDay ?? completedCount}: ${
                  DAILY_PROMPTS[(nextAvailableDay ?? completedCount) - 1]
                }`}
          </p>
          <div className="mt-3 flex items-center justify-center gap-2.5">
            {[1, 2, 3, 4, 5, 6, 7].map((day) => {
              const active = day <= completedCount;
              const isTodayTarget = day === nextAvailableDay;
              return (
                <button
                  key={day}
                  type="button"
                  disabled={!isTodayTarget}
                  onClick={() => handleCheckInDay(day)}
                  aria-pressed={active}
                  aria-label={`Day ${day}${active ? " completed" : isTodayTarget ? " available today" : " locked"}`}
                  className={`w-9 h-9 rounded-full border-2 text-xs font-bold transition-all ${
                    active
                      ? "bg-[#0F5132] border-[#0F5132] text-white cursor-default"
                      : isTodayTarget
                        ? "bg-white border-[#0F5132] text-[#0F5132] ring-2 ring-[#0F5132]/30 hover:bg-[#0F5132]/10 cursor-pointer"
                        : "bg-stone-100 border-stone-300 text-stone-400 cursor-not-allowed"
                  }`}
                >
                  {active ? "✓" : day}
                </button>
              );
            })}
          </div>
          <p aria-live="polite" className="mt-2.5 text-xs font-semibold text-[#1D1636]">
            {completedCount === 7
              ? "7 of 7 quiet days complete! You're a Quiet Driver."
              : checkedInToday
                ? `${completedCount} of 7 quiet days. Come back tomorrow for Day ${completedCount + 1}.`
                : `${completedCount} of 7 quiet days. Tap Day ${nextAvailableDay} to check in today.`}
          </p>

          {completedCount > 0 && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleShareStreak}
                className="rounded-full bg-[#0F5132] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#0c4128] transition-colors cursor-pointer"
              >
                {sharedStreak ? "Copied streak!" : "Share my streak"}
              </button>
              <button
                type="button"
                onClick={handleDownloadStreakCard}
                className="rounded-full border border-[#0F5132] bg-white px-4 py-1.5 text-xs font-bold text-[#0F5132] hover:bg-[#0F5132]/10 transition-colors cursor-pointer"
              >
                Download Story Card (PNG)
              </button>
              <button
                type="button"
                onClick={resetChallenge}
                className="px-2 py-1.5 text-xs text-stone-500 underline hover:text-stone-700 cursor-pointer"
              >
                Reset
              </button>
            </div>
          )}
        </div>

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
