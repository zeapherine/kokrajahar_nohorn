import React from "react";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import { SupportActions } from "@/components/SupportActions";
import { QuietGames } from "@/components/QuietGames";

const DIAMOND_STRIP_BG = `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='16' height='16' fill='%231D1636'/%3E%3Cpolygon points='8,1 14,8 8,15 2,8' fill='%23C81D25'/%3E%3Cpolygon points='8,4 11,8 8,12 5,8' fill='%23F5B700'/%3E%3C/svg%3E")`;

const FOOTER_DIAMOND_BG = `url("data:image/svg+xml,%3Csvg width='28' height='20' viewBox='0 0 28 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpolygon points='14,2 22,10 14,18 6,10' fill='%23F5B700'/%3E%3Cpolygon points='14,6 18,10 14,14 10,10' fill='%23C81D25'/%3E%3C/svg%3E")`;

export default function Home() {
  return (
    <div className="relative min-h-screen bg-[#FFFDF7] text-[#1D1636] flex flex-col">
      {/* Left & Right Traditional Bodo Diamond Borders */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-0 z-50 w-2.5 sm:w-3.5"
        style={{ backgroundImage: DIAMOND_STRIP_BG, backgroundRepeat: "repeat-y" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 right-0 z-50 w-2.5 sm:w-3.5"
        style={{ backgroundImage: DIAMOND_STRIP_BG, backgroundRepeat: "repeat-y" }}
      />

      <div className="px-2.5 sm:px-3.5 flex-1 flex flex-col">
        <Navbar />

        <main className="flex-1">
          {/* ---------------------------------------------------------------- */}
          {/* 1. HERO SECTION                                                  */}
          {/* ---------------------------------------------------------------- */}
          <section className="relative overflow-hidden bg-[#0b3b24] text-white">
            <Image
              src="/images/kokrajhar-hero.jpg"
              alt="Aerial view of Kokrajhar"
              fill
              sizes="100vw"
              priority
              className="object-cover opacity-25 mix-blend-luminosity"
            />
            <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pt-10 pb-12">
              <span className="inline-block rounded-full bg-[#F5B700] px-4 py-1 text-xs font-bold text-[#1D1636] shadow-sm">
                Starts January 2027 · 16 days to go
              </span>

              <h1 className="mt-5 text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.08]">
                Assam&apos;s first{" "}
                <span className="text-[#F5B700]">horn free</span> city
              </h1>

              <p className="mt-4 max-w-xl font-serif italic text-base sm:text-lg text-white/90">
                A civic movement to make Kokrajhar a silent, welcoming tourist zone.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#join"
                  className="inline-flex items-center justify-center rounded-full bg-[#C81D25] px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[#a6171e] transition-colors"
                >
                  Take the pledge
                </a>
                <a
                  href="#play"
                  className="inline-flex items-center justify-center rounded-full border border-white/60 bg-[#0F5132]/70 px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0F5132] transition-colors"
                >
                  Play the quiet games
                </a>
              </div>

              <div className="mt-5 text-xs text-white/75 space-y-0.5">
                <p>An initiative of District Commissioner Office and Kokrajhar Municipal Board</p>
                <p className="font-semibold text-white/90">#ISupportHornFreeKokrajhar</p>
              </div>

              {/* Framed Hero Illustration Card */}
              <div className="mt-8 rounded-2xl border-2 border-[#F5B700] overflow-hidden shadow-2xl bg-[#0F5132]">
                <div className="relative aspect-[16/9] w-full">
                  <Image
                    src="/images/kokrajhar-gate.jpg"
                    alt="Kokrajhar Bodoland Gate — Horn Free Zone"
                    fill
                    sizes="(max-width: 896px) 100vw, 896px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------------- */}
          {/* 2. SMALL HABITS. BIG PRIDE.                                      */}
          {/* ---------------------------------------------------------------- */}
          <section id="why" className="py-10 px-4 sm:px-6 bg-[#FFFDF7]">
            <div className="max-w-4xl mx-auto">
              <div className="relative overflow-hidden rounded-3xl bg-[#0F5132] px-6 py-10 sm:py-12 text-center text-white shadow-md">
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Small habits. Big pride.
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-white/85">
                  So every person in Kokrajhar can say
                </p>
                <p className="mt-2 font-serif italic text-xl sm:text-2xl font-bold text-[#F5B700]">
                  “I’m proud of my town”
                </p>
                <p className="mt-1 text-xs sm:text-sm text-white/85">
                  and mean it.
                </p>

                {/* Cultural motifs left & right */}
                <div className="mt-6 flex items-center justify-between max-w-md mx-auto text-3xl sm:text-4xl opacity-90">
                  <span title="Siphung flute">🎶</span>
                  <span title="Bagurumba dance">💃</span>
                </div>
              </div>

              {/* 3 Habit Cards */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl bg-white border border-stone-200/90 p-5 shadow-sm">
                  <div className="text-xl mb-2">⏱️</div>
                  <h3 className="text-sm font-extrabold text-[#0F5132]">
                    Wait five seconds
                  </h3>
                  <p className="mt-1 text-xs text-stone-600">
                    Patience is the new status.
                  </p>
                </div>

                <div className="rounded-xl bg-white border border-stone-200/90 p-5 shadow-sm">
                  <div className="text-xl mb-2">📯</div>
                  <h3 className="text-sm font-extrabold text-[#0F5132]">
                    Horn for danger only
                  </h3>
                  <p className="mt-1 text-xs text-stone-600">
                    Keep it for real emergencies.
                  </p>
                </div>

                <div className="rounded-xl bg-white border border-stone-200/90 p-5 shadow-sm">
                  <div className="text-xl mb-2">🅿️</div>
                  <h3 className="text-sm font-extrabold text-[#0F5132]">
                    Park in the marked bays
                  </h3>
                  <p className="mt-1 text-xs text-stone-600">
                    Keep the road clear for all.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------------- */}
          {/* 3. WHAT IS CHANGING ON THE ROAD                                  */}
          {/* ---------------------------------------------------------------- */}
          <section className="py-8 px-4 sm:px-6 bg-[#FFFDF7]">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1D1636]">
                What is changing on the road
              </h2>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl bg-white border border-stone-200/90 p-5 shadow-sm">
                  <div className="text-xl mb-2">🅿️</div>
                  <h3 className="text-sm font-extrabold text-[#0F5132]">
                    Marked parking bays
                  </h3>
                  <p className="mt-1 text-xs text-stone-600">
                    Cars and bikes in clear lines.
                  </p>
                </div>

                <div className="rounded-xl bg-white border border-stone-200/90 p-5 shadow-sm">
                  <div className="text-xl mb-2">⚠️</div>
                  <h3 className="text-sm font-extrabold text-[#0F5132]">
                    Zebra crossings at schools
                  </h3>
                  <p className="mt-1 text-xs text-stone-600">
                    Safe, visible crossings.
                  </p>
                </div>

                <div className="rounded-xl bg-white border border-stone-200/90 p-5 shadow-sm">
                  <div className="text-xl mb-2">🚦</div>
                  <h3 className="text-sm font-extrabold text-[#0F5132]">
                    Clear signs and speed limits
                  </h3>
                  <p className="mt-1 text-xs text-stone-600">
                    A calmer, readable road.
                  </p>
                </div>

                <div className="rounded-xl bg-white border border-stone-200/90 p-5 shadow-sm">
                  <div className="text-xl mb-2">🧺</div>
                  <h3 className="text-sm font-extrabold text-[#0F5132]">
                    Dignified vendor spaces
                  </h3>
                  <p className="mt-1 text-xs text-stone-600">
                    A proper place to trade.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------------- */}
          {/* 4. A CALL FROM OUR LEADERS                                       */}
          {/* ---------------------------------------------------------------- */}
          <section id="messages" className="py-12 px-4 sm:px-6 bg-[#FFFDF7]">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1D1636]">
                A call from our leaders
              </h2>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Leader 1 */}
                <article className="rounded-2xl bg-white border border-stone-200/90 p-6 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full border-2 border-[#C81D25] bg-[#FAF8F0] flex items-center justify-center text-lg font-extrabold text-[#0F5132] shrink-0">
                      HM
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold text-[#0F5132]">
                        Sjt. Hagrama Mohilary
                      </h3>
                      <p className="text-xs text-stone-500">Chief of BTC</p>
                    </div>
                  </div>
                  <blockquote className="mt-4 font-serif italic text-xs sm:text-sm text-stone-700 leading-relaxed">
                    “I earnestly appeal to all VIPs, dignitaries, and citizens to
                    join the ‘Serene Kokrajhar’ initiative for a horn-free
                    Kokrajhar town. Unnecessary honking harms our health,
                    disturbs students, and troubles the elderly and patients. Let
                    us promote responsible driving and use horns only when truly
                    necessary. Together, we can create a peaceful, healthier, and
                    noise-free environment for everyone. Your wholehearted
                    cooperation is truly vital. Quieter roads, calmer minds. Let
                    us build a Kokrajhar that sets an example for all!”
                  </blockquote>
                </article>

                {/* Leader 2 */}
                <article className="rounded-2xl bg-white border border-stone-200/90 p-6 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full border-2 border-[#C81D25] bg-[#FAF8F0] flex items-center justify-center text-lg font-extrabold text-[#0F5132] shrink-0">
                      PC
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold text-[#0F5132]">
                        Sjt. Pankaj Chakravarty, ACS
                      </h3>
                      <p className="text-xs text-stone-500">
                        District Commissioner, Kokrajhar
                      </p>
                    </div>
                  </div>
                  <blockquote className="mt-4 font-serif italic text-xs sm:text-sm text-stone-700 leading-relaxed">
                    “Our vision is to make Kokrajhar a horn-free town, inspired
                    by the civic discipline and culture of Aizawl, Mizoram.
                    Through active citizen participation and support from the
                    Municipal Board and District Administration, we aim to build
                    a culture of patience, road safety and mutual respect. This
                    initiative will not only improve the quality of urban life
                    but also strengthen Kokrajhar’s identity as a peaceful,
                    welcoming and tourism-friendly destination.”
                  </blockquote>
                </article>
              </div>

              {/* Red Pill Banner */}
              <div className="mt-10 rounded-full bg-[#C81D25] py-3.5 px-6 text-center text-base sm:text-lg font-extrabold text-white shadow-sm">
                Quiet roads. Proud town.
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------------- */}
          {/* 5. SHOW YOUR SUPPORT + PLEDGE + CHALLENGE + COUNTER              */}
          {/* ---------------------------------------------------------------- */}
          <SupportActions />

          {/* ---------------------------------------------------------------- */}
          {/* 6. PLAY THE QUIET GAMES                                          */}
          {/* ---------------------------------------------------------------- */}
          <QuietGames />
        </main>

        {/* ------------------------------------------------------------------ */}
        {/* 7. FOOTER                                                          */}
        {/* ------------------------------------------------------------------ */}
        <footer className="bg-[#0F5132] text-white">
          <div
            aria-hidden="true"
            className="h-5 w-full"
            style={{
              backgroundImage: FOOTER_DIAMOND_BG,
              backgroundRepeat: "repeat-x",
            }}
          />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 text-center">
            <p className="text-base sm:text-lg font-extrabold tracking-tight">
              Kokrajhar. Set the standard.
            </p>
            <p className="mt-2 text-xs text-white/80">
              An initiative of District Commissioner Office and Kokrajhar
              Municipal Board · with BTC and Mijing Youth Foundation
            </p>
            <p className="mt-2 text-xs text-white/75">
              WhatsApp and helpline numbers to be added · #ISupportHornFreeKokrajhar
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
