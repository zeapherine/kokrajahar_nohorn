"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";

/* -------------------------------------------------------------------------- */
/* Web Audio & Haptic Vibration helpers (mobile-safe)                         */
/* -------------------------------------------------------------------------- */
function triggerHaptic(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore on unsupported browsers
    }
  }
}

function playTone(
  type: "click" | "chime" | "honk" | "pop" | "win",
  muted: boolean
) {
  if (muted || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === "click") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.04);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      osc.start(now);
      osc.stop(now + 0.045);
    } else if (type === "chime") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (type === "honk") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (type === "pop") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === "win") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.09);
      osc.frequency.setValueAtTime(783.99, now + 0.18);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    }
  } catch {
    // Ignore audio errors on restricted devices
  }
}

/* -------------------------------------------------------------------------- */
/* Calm the Street                                                            */
/* -------------------------------------------------------------------------- */
type StreetTile = {
  id: number;
  kind: "honk" | "safe" | null;
  emoji: string;
  label: string;
};

const HONK_TYPES = [
  { emoji: "🚗", label: "Honking car" },
  { emoji: "🏍️", label: "Honking bike" },
  { emoji: "🛺", label: "Honking auto" },
];

const SAFE_TYPES = [
  { emoji: "🚑", label: "Ambulance" },
  { emoji: "🚶", label: "Pedestrian" },
  { emoji: "🚲", label: "Cyclist" },
];

function createEmptyGrid(): StreetTile[] {
  return Array.from({ length: 6 }, (_, id) => ({
    id,
    kind: null,
    emoji: "",
    label: "",
  }));
}

export function QuietGames() {
  const [muted, setMuted] = useState(false);
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [grid, setGrid] = useState<StreetTile[]>(createEmptyGrid);
  const [flashMsg, setFlashMsg] = useState("Tap honkers 📢, spare 🚑 🚶 🚲!");
  const [copied, setCopied] = useState(false);

  const spawnRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const clockRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopGame = useCallback(() => {
    setRunning(false);
    if (spawnRef.current) clearInterval(spawnRef.current);
    if (clockRef.current) clearInterval(clockRef.current);
    spawnRef.current = null;
    clockRef.current = null;
    setGrid(createEmptyGrid());
  }, []);

  useEffect(() => {
    return () => {
      if (spawnRef.current) clearInterval(spawnRef.current);
      if (clockRef.current) clearInterval(clockRef.current);
    };
  }, []);

  useEffect(() => {
    if (running && timeLeft <= 0) {
      stopGame();
      setBestScore((prev) => Math.max(prev, score));
      setFlashMsg(`Time's up! Street calmed: ${score} pts.`);
      playTone("win", muted);
      triggerHaptic([40, 60, 80]);
    }
  }, [running, timeLeft, score, stopGame, muted]);

  const startGame = () => {
    playTone("click", muted);
    triggerHaptic(20);
    setScore(0);
    setTimeLeft(20);
    setRunning(true);
    setCopied(false);
    setFlashMsg("Tap honkers fast!");
    setGrid(createEmptyGrid());

    clockRef.current = setInterval(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);

    spawnRef.current = setInterval(() => {
      setGrid((prev) => {
        const next = [...prev];
        const idx = Math.floor(Math.random() * next.length);
        const isHonk = Math.random() < 0.7;
        if (isHonk) {
          const item =
            HONK_TYPES[Math.floor(Math.random() * HONK_TYPES.length)];
          next[idx] = {
            id: idx,
            kind: "honk",
            emoji: item.emoji,
            label: item.label,
          };
        } else {
          const item =
            SAFE_TYPES[Math.floor(Math.random() * SAFE_TYPES.length)];
          next[idx] = {
            id: idx,
            kind: "safe",
            emoji: item.emoji,
            label: item.label,
          };
        }
        return next;
      });
    }, 650);
  };

  const handleStopClick = () => {
    playTone("click", muted);
    triggerHaptic(15);
    stopGame();
    setFlashMsg("Paused. Tap Start to play again.");
  };

  const handleTileTap = (tile: StreetTile) => {
    if (!running) return;

    if (!tile.kind) {
      playTone("click", muted);
      triggerHaptic(8);
      return;
    }

    if (tile.kind === "honk") {
      setScore((s) => s + 10);
      playTone("pop", muted);
      triggerHaptic(18);
      setFlashMsg("🤫 Calmed! +10");
    } else {
      setScore((s) => Math.max(0, s - 10));
      playTone("honk", muted);
      triggerHaptic([35, 40, 35]);
      setFlashMsg(`Careful! Let ${tile.label} pass (-10)`);
    }

    setGrid((prev) =>
      prev.map((t) =>
        t.id === tile.id ? { id: t.id, kind: null, emoji: "", label: "" } : t
      )
    );
  };

  const handleShareScore = async () => {
    playTone("click", muted);
    triggerHaptic(15);
    const shareScore = Math.max(score, bestScore);
    const text = `I scored ${shareScore} Calm pts in "Calm the Street" on No Horn Kokrajhar! 🤫🌿 Can you beat my score?`;
    const url = typeof window !== "undefined" ? window.location.href : "";

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "No Horn Kokrajhar — Calm the Street",
          text,
          url,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(`${text} ${url}`.trim());
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // Ignore clipboard errors
      }
    }
  };

  const toggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (!nextMuted) {
      playTone("click", false);
    }
    triggerHaptic(12);
  };

  const showShare = !running && (score > 0 || bestScore > 0);

  return (
    <section
      id="play"
      className="bg-[#FAF8F0] py-14 px-4 sm:px-6 border-t border-stone-200/70"
    >
      <div className="max-w-xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1D1636]">
              Calm the street
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              20-second rush. Tap honking vehicles to shush them, spare 🚑 🚶 🚲.
            </p>
          </div>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Unmute game sounds" : "Mute game sounds"}
            className="touch-manipulation rounded-full bg-white border border-stone-200 px-3.5 py-1.5 text-xs font-semibold text-[#1D1636] hover:bg-stone-50 active:scale-95 transition-all cursor-pointer"
          >
            {muted ? "🔇 Muted" : "🔊 Sound"}
          </button>
        </div>

        <div className="mt-6 rounded-2xl bg-white border border-stone-200/90 border-t-4 border-t-[#F5B700] p-5 sm:p-6 shadow-sm select-none">
          <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[#1D1636] bg-[#FAF8F0] rounded-xl px-3.5 py-2 border border-stone-200/70">
            <span>Score: {score}</span>
            {bestScore > 0 && (
              <span className="text-[#0F5132]">Best: {bestScore}</span>
            )}
            <span className={timeLeft <= 5 && running ? "text-[#C81D25]" : ""}>
              ⏱ {timeLeft}s
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
            {grid.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={() => handleTileTap(tile)}
                disabled={!running}
                aria-label={tile.label || "Empty road"}
                className={`touch-manipulation h-20 sm:h-24 rounded-xl flex flex-col items-center justify-center transition-all active:scale-90 cursor-pointer ${
                  tile.kind === "honk"
                    ? "bg-[#C81D25]/10 border-2 border-[#C81D25] shadow-sm"
                    : tile.kind === "safe"
                    ? "bg-[#0F5132]/10 border-2 border-[#0F5132]"
                    : "bg-stone-100 border border-stone-200/80"
                }`}
              >
                {tile.kind ? (
                  <>
                    <span className="text-3xl leading-none">{tile.emoji}</span>
                    <span className="text-[11px] font-bold mt-1 text-[#1D1636]">
                      {tile.kind === "honk" ? "📢 Tap!" : "Pass"}
                    </span>
                  </>
                ) : (
                  <span className="text-stone-300 text-xs">···</span>
                )}
              </button>
            ))}
          </div>

          <p className="mt-3 text-center text-xs sm:text-sm font-semibold text-[#1D1636] min-h-[1.25rem]">
            {flashMsg}
          </p>

          <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={running ? handleStopClick : startGame}
              className={`touch-manipulation min-h-[48px] flex-1 rounded-xl px-5 py-2.5 text-sm font-bold transition-all active:scale-95 cursor-pointer ${
                running
                  ? "bg-stone-200 text-[#1D1636] hover:bg-stone-300"
                  : "bg-[#F5B700] text-[#1D1636] hover:bg-[#dca400]"
              }`}
            >
              {running ? "Stop" : timeLeft === 0 ? "Play again" : "Start 20s rush"}
            </button>

            {showShare && (
              <button
                type="button"
                onClick={handleShareScore}
                className="touch-manipulation min-h-[48px] sm:w-auto rounded-xl bg-[#0F5132] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0b3d25] active:scale-95 transition-all cursor-pointer"
              >
                {copied ? "✓ Score copied!" : "📤 Share score"}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
