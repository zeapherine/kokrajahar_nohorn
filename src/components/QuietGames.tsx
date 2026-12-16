"use client";

import React, { useState, useEffect, useRef } from "react";

/* -------------------------------------------------------------------------- */
/* Game 1: Hold your horn                                                     */
/* -------------------------------------------------------------------------- */
function HoldYourHornGame() {
  const [phase, setPhase] = useState<"idle" | "red" | "green" | "done">("idle");
  const [round, setRound] = useState(0);
  const [status, setStatus] = useState("Press start.");
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const greenTimestampRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimer();
  }, []);

  const startRound = (nextRound: number) => {
    clearTimer();
    setPhase("red");
    setRound(nextRound);
    setStatus(`Round ${nextRound}/5 · Red light. Stay off the horn...`);

    const delay = 1400 + Math.floor(Math.random() * 1800);
    timerRef.current = setTimeout(() => {
      setPhase("green");
      greenTimestampRef.current = performance.now();
      setStatus(`Round ${nextRound}/5 · Green! Press Go!`);
    }, delay);
  };

  const handleStart = () => {
    setReactionTimes([]);
    startRound(1);
  };

  const handleHorn = () => {
    if (phase === "red" || phase === "green") {
      clearTimer();
      setStatus("Oops! You honked. Patience wins — try this round again.");
      setTimeout(() => startRound(round), 1100);
    }
  };

  const handleGo = () => {
    if (phase === "red") {
      clearTimer();
      setStatus("Too early! Wait for green.");
      setTimeout(() => startRound(round), 1000);
      return;
    }
    if (phase === "green") {
      const rt = Math.round(performance.now() - greenTimestampRef.current);
      const updated = [...reactionTimes, rt];
      setReactionTimes(updated);
      if (round >= 5) {
        const avg = Math.round(
          updated.reduce((a, b) => a + b, 0) / updated.length
        );
        setPhase("done");
        setStatus(`5/5 complete! Average reaction: ${avg} ms. Zero honks.`);
      } else {
        setStatus(`Nice! ${rt} ms. Next round...`);
        setTimeout(() => startRound(round + 1), 800);
      }
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-stone-200/90 border-t-4 border-t-[#F5B700] p-6 shadow-sm flex flex-col justify-between">
      <div>
        <h3 className="text-lg font-extrabold text-[#1D1636]">Hold your horn</h3>
        <p className="mt-1 text-xs sm:text-sm text-stone-600">
          Stay off the horn on red. Press Go the moment it turns green. Five rounds.
        </p>

        {/* Traffic light */}
        <div className="my-5 flex justify-center">
          <div className="w-16 rounded-2xl bg-[#18181b] p-2.5 flex flex-col items-center gap-2.5 shadow-inner">
            <div
              className={`w-9 h-9 rounded-full transition-all ${
                phase === "red"
                  ? "bg-[#C81D25] shadow-[0_0_16px_rgba(200,29,37,0.85)]"
                  : "bg-[#27272a]"
              }`}
            />
            <div className="w-9 h-9 rounded-full bg-[#27272a]" />
            <div
              className={`w-9 h-9 rounded-full transition-all ${
                phase === "green"
                  ? "bg-[#16a34a] shadow-[0_0_16px_rgba(22,163,74,0.85)]"
                  : "bg-[#27272a]"
              }`}
            />
          </div>
        </div>

        <p className="text-xs sm:text-sm font-semibold text-[#1D1636] mb-4 min-h-[1.25rem]">
          {status}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={handleHorn}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#C81D25] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#a6171e] transition-colors cursor-pointer"
        >
          <span>📯</span> Horn
        </button>
        <button
          type="button"
          onClick={handleGo}
          className={`inline-flex items-center rounded-full px-5 py-2 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer ${
            phase === "green"
              ? "bg-[#0F5132] hover:bg-[#0b3d25]"
              : "bg-[#8ba899] hover:bg-[#779686]"
          }`}
        >
          Go
        </button>
        <button
          type="button"
          onClick={handleStart}
          className="inline-flex items-center rounded-full bg-[#F5B700] px-5 py-2 text-xs sm:text-sm font-bold text-[#1D1636] hover:bg-[#dca400] transition-colors cursor-pointer"
        >
          {phase === "done" ? "Replay" : "Start"}
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Game 2: Horn or wait?                                                      */
/* -------------------------------------------------------------------------- */
const ROAD_MOMENTS = [
  {
    prompt: "1/6. A child runs onto the road just ahead of your bike.",
    answer: "horn" as const,
    note: "Right — a brief warning horn prevents danger.",
  },
  {
    prompt: "2/6. The traffic signal just turned green 1 second ago.",
    answer: "wait" as const,
    note: "Wait five seconds — give the vehicle ahead a moment to move.",
  },
  {
    prompt: "3/6. A school bus is stopped ahead letting children cross.",
    answer: "wait" as const,
    note: "Always wait quietly near schools and crossings.",
  },
  {
    prompt: "4/6. A car is reversing out of a blind lane toward you.",
    answer: "horn" as const,
    note: "A short tap alerts the driver to prevent a collision.",
  },
  {
    prompt: "5/6. You are stuck in slow market traffic in Kokrajhar town.",
    answer: "wait" as const,
    note: "Honking won't clear traffic — patience keeps the market calm.",
  },
  {
    prompt: "6/6. An elderly pedestrian is taking time at a zebra crossing.",
    answer: "wait" as const,
    note: "Wait with dignity. Every road user deserves respect.",
  },
];

function HornOrWaitGame() {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const handleChoice = (choice: "horn" | "wait") => {
    if (finished || feedback) return;
    const current = ROAD_MOMENTS[index];
    const correct = current.answer === choice;
    if (correct) setScore((s) => s + 1);
    setFeedback(
      correct ? `✓ ${current.note}` : `✕ ${current.note}`
    );

    setTimeout(() => {
      setFeedback(null);
      if (index + 1 >= ROAD_MOMENTS.length) {
        setFinished(true);
      } else {
        setIndex((i) => i + 1);
      }
    }, 1200);
  };

  const reset = () => {
    setIndex(0);
    setScore(0);
    setFeedback(null);
    setFinished(false);
  };

  return (
    <div className="rounded-2xl bg-white border border-stone-200/90 border-t-4 border-t-[#F5B700] p-6 shadow-sm flex flex-col justify-between">
      <div>
        <h3 className="text-lg font-extrabold text-[#1D1636]">Horn or wait?</h3>
        <p className="mt-1 text-xs sm:text-sm text-stone-600">
          Six real road moments. Is the horn right, or is waiting?
        </p>

        {!finished ? (
          <div className="mt-5">
            <p className="text-sm font-bold text-[#1D1636] leading-snug min-h-[2.75rem]">
              {ROAD_MOMENTS[index].prompt}
            </p>
            {feedback && (
              <p className="mt-2 text-xs font-medium text-[#0F5132]">
                {feedback}
              </p>
            )}
          </div>
        ) : (
          <div className="mt-5">
            <p className="text-sm font-bold text-[#0F5132]">
              You scored {score} out of {ROAD_MOMENTS.length}!
            </p>
            <p className="mt-1 text-xs text-stone-600">
              Horn for danger only. Patience for everything else.
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-center gap-3">
        {!finished ? (
          <>
            <button
              type="button"
              onClick={() => handleChoice("horn")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C81D25] px-5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#a6171e] transition-colors cursor-pointer"
            >
              <span>📯</span> Horn
            </button>
            <button
              type="button"
              onClick={() => handleChoice("wait")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5132] px-5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#0b3d25] transition-colors cursor-pointer"
            >
              <span>⏳</span> Wait
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center rounded-full bg-[#F5B700] px-5 py-2 text-xs sm:text-sm font-bold text-[#1D1636] hover:bg-[#dca400] transition-colors cursor-pointer"
          >
            Play again
          </button>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Game 3: Kokrajhar pairs                                                    */
/* -------------------------------------------------------------------------- */
const PAIR_SYMBOLS = ["🚲", "🌿", "🚸", "🕊️", "🅿️", "🎶"];

function createOrderedDeck() {
  return [...PAIR_SYMBOLS, ...PAIR_SYMBOLS].map((symbol, idx) => ({
    id: idx,
    symbol,
  }));
}

function createShuffledDeck() {
  const deck = createOrderedDeck();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function KokrajharPairsGame() {
  const [cards, setCards] = useState(createOrderedDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  useEffect(() => {
    setCards(createShuffledDeck());
  }, []);

  const handleCardClick = (idx: number) => {
    if (
      flipped.length === 2 ||
      flipped.includes(idx) ||
      matched.includes(idx)
    ) {
      return;
    }

    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [first, second] = nextFlipped;
      if (cards[first].symbol === cards[second].symbol) {
        setMatched((prev) => [...prev, first, second]);
        setFlipped([]);
      } else {
        setTimeout(() => setFlipped([]), 700);
      }
    }
  };

  const resetGame = () => {
    setCards(createShuffledDeck());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  const allMatched = matched.length === cards.length;

  return (
    <div className="rounded-2xl bg-white border border-stone-200/90 border-t-4 border-t-[#F5B700] p-6 shadow-sm">
      <h3 className="text-lg font-extrabold text-[#1D1636]">Kokrajhar pairs</h3>
      <p className="mt-1 text-xs sm:text-sm text-stone-600">
        Match the six pairs in as few moves as you can.
      </p>

      <div className="mt-4 grid grid-cols-4 gap-2.5 max-w-xs mx-auto">
        {cards.map((card, idx) => {
          const isRevealed = flipped.includes(idx) || matched.includes(idx);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardClick(idx)}
              aria-label={`Card ${idx + 1}`}
              className={`aspect-square rounded-lg flex items-center justify-center text-2xl transition-all cursor-pointer ${
                isRevealed
                  ? "bg-[#FFFDF7] border-2 border-[#0F5132] scale-95"
                  : "bg-[#14532d] hover:bg-[#166534] shadow-sm"
              }`}
            >
              {isRevealed ? card.symbol : ""}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs sm:text-sm font-semibold text-[#1D1636]">
        <span>
          {allMatched
            ? `All 6 pairs matched in ${moves} moves!`
            : moves === 0
            ? "Tap a card."
            : `Moves: ${moves} · Pairs: ${matched.length / 2}/6`}
        </span>
        {moves > 0 && (
          <button
            type="button"
            onClick={resetGame}
            className="text-xs font-bold text-[#0F5132] hover:underline cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Exported Section                                                           */
/* -------------------------------------------------------------------------- */
export function QuietGames() {
  return (
    <section id="play" className="bg-[#FAF8F0] py-14 px-4 sm:px-6 border-t border-stone-200/70">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1D1636]">
          Play the quiet games
        </h2>
        <p className="mt-1.5 text-sm text-stone-600">
          Three small games. Each one is a habit in disguise.
        </p>

        <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-5">
          <HoldYourHornGame />
          <HornOrWaitGame />
          <KokrajharPairsGame />
        </div>
      </div>
    </section>
  );
}
