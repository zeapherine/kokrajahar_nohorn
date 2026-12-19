import React, { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SupportActions } from "@/components/SupportActions";
import { LaunchCountdown } from "@/components/LaunchCountdown";
import { HeroCarousel } from "@/components/HeroCarousel";
import { TownRules } from "@/components/TownRules";
import { CitizenVoices } from "@/components/CitizenVoices";
import { SocialLinks } from "@/components/SocialLinks";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-[#FFFDF7] text-[#1D1636] flex flex-col">
      <div className="flex-1 flex flex-col">
        <SiteHeader />

        <main className="flex-1">
          {/* ---------------------------------------------------------------- */}
          {/* 1. HERO SECTION                                                  */}
          {/* ---------------------------------------------------------------- */}
          <section className="relative overflow-hidden bg-[#0F5132] text-white">
            {/* Ends the desktop photo above the countdown, so the bar does not cover it */}
            <div className="relative">
              {/* Town photo: a band above the text on phones, the right side on desktop */}
              <div className="relative h-56 sm:h-72 md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[68%]">
                <Image
                  src="/images/kokrajhar-horn-free-street.jpg"
                  alt="Aerial view of a tree-lined Kokrajhar road with No Honking and Silent Zone markings"
                  fill
                  sizes="(max-width: 768px) 100vw, 68vw"
                  preload
                  className="object-cover object-bottom"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0F5132] via-transparent to-transparent md:-left-px md:bg-gradient-to-r md:via-[#0F5132]/35"
                />
              </div>

              <div className="relative mx-auto max-w-[67rem] px-4 pb-8 pt-2 sm:px-6 md:flex md:min-h-[27rem] md:flex-col md:justify-center md:py-10">
                <div className="md:max-w-[30rem]">
                  <span className="inline-block rounded-full bg-[#F5B700] px-3 py-1 text-xs font-bold text-[#1D1636]">
                    Launching 1 January 2027
                  </span>

                  <h1 className="mt-4 text-4xl font-extrabold uppercase leading-[1.05] tracking-tight sm:text-5xl">
                    Assam&apos;s first{" "}
                    <span className="block text-[#F5B700]">horn free city</span>
                  </h1>

                  <p className="mt-3 font-serif italic text-base text-white/90 sm:text-lg">
                    A civic movement to make Kokrajhar a silent, welcoming tourist zone.
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <a
                      href="#join"
                      className="inline-flex items-center justify-center rounded-md bg-[#C81D25] px-5 py-2.5 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#a6171e]"
                    >
                      Show your support
                    </a>
                    <a
                      href="#messages"
                      className="inline-flex items-center justify-center rounded-md border border-white/60 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                    >
                      Hear from our leaders
                    </a>
                  </div>

                  <div className="mt-5 space-y-0.5 text-xs text-white/80">
                    <p>An initiative of District Commissioner Office and Kokrajhar Municipal Board</p>
                    <p className="font-semibold text-white">#ISupportHornFreeKokrajhar</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <LaunchCountdown />
            </div>
          </section>

          <HeroCarousel />

          {/* ---------------------------------------------------------------- */}
          {/* 3. WHAT IS CHANGING ON THE ROAD                                  */}
          {/* ---------------------------------------------------------------- */}
          <TownRules />

          {/* ---------------------------------------------------------------- */}
          {/* 4. A CALL FROM OUR LEADERS                                       */}
          {/* ---------------------------------------------------------------- */}
          <section id="messages" className="scroll-mt-16 bg-white px-4 py-10 sm:px-6">
            <div className="mx-auto max-w-5xl">
              <h2 className="text-center text-xl font-extrabold uppercase tracking-tight text-[#1D1636] sm:text-2xl">
                A call from our leaders
              </h2>

              <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
                <article className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:flex-row sm:gap-4 lg:flex-col">
                  <Image
                    src="/images/hagrama-mohilary.webp"
                    alt="Sjt. Hagrama Mohilary, Chief of BTC"
                    width={112}
                    height={112}
                    className="h-14 w-14 shrink-0 rounded-full border-2 border-[#C81D25] bg-[#FFFDF7] object-cover object-top"
                  />
                  <div className="flex flex-1 flex-col">
                    <span aria-hidden="true" className="block h-5 font-serif text-4xl font-bold leading-none text-[#F5B700]">“</span>
                    <blockquote className="flex-1 text-xs leading-relaxed text-stone-700 sm:text-[13px]">
                      I earnestly appeal to all VIPs, dignitaries, and citizens to
                      join the ‘Serene Kokrajhar’ initiative for a horn-free
                      Kokrajhar town. Unnecessary honking harms our health,
                      disturbs students, and troubles the elderly and patients. Let
                      us promote responsible driving and use horns only when truly
                      necessary. Together, we can create a peaceful, healthier, and
                      noise-free environment for everyone. Your wholehearted
                      cooperation is truly vital. Quieter roads, calmer minds. Let
                      us build a Kokrajhar that sets an example for all!
                    </blockquote>
                    <h3 className="mt-3 text-sm font-extrabold text-[#0F5132]">Sjt. Hagrama Mohilary</h3>
                    <p className="text-xs text-stone-500">Chief of BTC</p>
                  </div>
                </article>
                <article className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:flex-row sm:gap-4 lg:flex-col">
                  <Image
                    src="/images/pankaj-chakravarty.jpeg"
                    alt="Sjt. Pankaj Chakravarty, ACS, District Commissioner, Kokrajhar"
                    width={112}
                    height={112}
                    className="h-14 w-14 shrink-0 rounded-full border-2 border-[#C81D25] bg-[#FFFDF7] object-cover object-[50%_70%]"
                  />
                  <div className="flex flex-1 flex-col">
                    <span aria-hidden="true" className="block h-5 font-serif text-4xl font-bold leading-none text-[#F5B700]">“</span>
                    <blockquote className="flex-1 text-xs leading-relaxed text-stone-700 sm:text-[13px]">
                      Our vision is to make Kokrajhar a horn-free town.
                      Through active citizen participation and support from the
                      Municipal Board and District Administration, we aim to build
                      a culture of patience, road safety and mutual respect. This
                      initiative will not only improve the quality of urban life
                      but also strengthen Kokrajhar’s identity as a peaceful,
                      welcoming and tourism-friendly destination.
                    </blockquote>
                    <h3 className="mt-3 text-sm font-extrabold text-[#0F5132]">Sjt. Pankaj Chakravarty, ACS</h3>
                    <p className="text-xs text-stone-500">District Commissioner, Kokrajhar</p>
                  </div>
                </article>
                <article className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:flex-row sm:gap-4 lg:flex-col">
                  <div
                    aria-hidden="true"
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#C81D25] bg-[#FFFDF7] font-serif text-lg font-bold text-[#0F5132]"
                  >
                    BN
                  </div>
                  <div className="flex flex-1 flex-col">
                    <span aria-hidden="true" className="block h-5 font-serif text-4xl font-bold leading-none text-[#F5B700]">“</span>
                    <blockquote className="flex-1 text-xs leading-relaxed text-stone-700 sm:text-[13px]">
                      <p className="font-bold text-[#1D1636]">
                        Better roads. Greener spaces. Quieter streets.
                      </p>
                      <p className="mt-2">
                        I am actively working on our shared goal of building a
                        Horn-Free Kokrajhar alongside the ongoing development of our
                        Kokrajhar city. Reducing noise pollution and improving local
                        infrastructure are our top priorities to make our city more
                        peace, clean and welcoming place for everyone.
                      </p>
                      <p className="mt-2">
                        Your cooperation and support are essential to make this
                        vision into reality. Thank you for standing with us as we
                        work together for a better Kokrajhar.
                      </p>
                    </blockquote>
                    <h3 className="mt-3 text-sm font-extrabold text-[#0F5132]">Sri Bishnu Narzary</h3>
                    <p className="text-xs text-stone-500">Chairman, Kokrajhar Municipal Board, Kokrajhar</p>
                  </div>
                </article>
              </div>

              <div className="mt-4 rounded-xl bg-[#C81D25] px-6 py-3 text-center text-base font-extrabold text-white">
                Quiet roads. Proud town.
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------------- */}
          {/* 5. VOLUNTEER                                                     */}
          {/* ---------------------------------------------------------------- */}
          <section id="volunteer" className="scroll-mt-16 bg-[#FFFDF7] px-4 py-10 sm:px-6">
            <div className="mx-auto max-w-5xl">
              <h2 className="text-center text-xl font-extrabold uppercase tracking-tight text-[#1D1636] sm:text-2xl">
                Be the calm at the junction
              </h2>
              <div className="mt-6 rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-6">
                <div>
                  <span className="inline-block rounded-full bg-[#F5B700] px-3 py-1 text-xs font-bold text-[#1D1636]">
                    Volunteers wanted
                  </span>
                  <p className="mt-2 max-w-xl text-sm text-stone-600">
                    Greet drivers at busy crossings, visit schools, put up signs or help on launch day. A few hours, close to home.
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-2 text-xs font-semibold" aria-label="Ways to help">
                    {["🚦 Junctions", "🎒 Schools", "🪧 Signs", "🎉 Events", "📸 Online"].map((r) => (
                      <li key={r} className="rounded-md border border-stone-200 bg-[#FFFDF7] px-3 py-1">{r}</li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/volunteer"
                  className="mt-5 inline-flex w-full shrink-0 items-center justify-center rounded-md bg-[#0F5132] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0b3f27] sm:mt-0 sm:w-auto"
                >
                  Register as a volunteer →
                </Link>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------------- */}
          {/* 6. YOUR VOICE: FEEDBACK + REPORTS                                */}
          {/* ---------------------------------------------------------------- */}
          <section id="voice" className="scroll-mt-16 bg-white px-4 py-10 sm:px-6">
            <div className="mx-auto max-w-5xl">
              <h2 className="text-center text-xl font-extrabold uppercase tracking-tight text-[#1D1636] sm:text-2xl">
                Your voice shapes the quiet
              </h2>
              <p className="mt-2 text-center font-serif italic text-sm text-stone-700 sm:text-base">
                You know your street best. Tell the Municipal Board what&apos;s working and where it needs help.
              </p>
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <Link
                  href="/report"
                  className="group flex gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition-colors hover:border-[#0F5132]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#0F5132]/10 text-xl" aria-hidden="true">📍</div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#0F5132]">Report something on the road</h3>
                    <p className="mt-1 text-sm text-stone-600">
                      A missing No Horn sign, a broken poster, a noisy junction. Add a photo and a pin on the map.
                    </p>
                    <span className="mt-3 inline-block text-sm font-bold text-[#C81D25] group-hover:underline">
                      Make a request →
                    </span>
                  </div>
                </Link>
                <Link
                  href="/feedback"
                  className="group flex gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition-colors hover:border-[#0F5132]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#0F5132]/10 text-xl" aria-hidden="true">💬</div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#0F5132]">Share how it&apos;s going</h3>
                    <p className="mt-1 text-sm text-stone-600">
                      Read what neighbours are saying on the community wall, and add your own voice.
                    </p>
                    <span className="mt-3 inline-block text-sm font-bold text-[#C81D25] group-hover:underline">
                      Community voices →
                    </span>
                  </div>
                </Link>
              </div>
              <p className="mt-6 text-center text-sm text-stone-600">
                Wondering about fines, volunteers or ambulances?{" "}
                <Link href="/faq" className="font-semibold text-[#0F5132] underline underline-offset-2">
                  Read the FAQs
                </Link>
              </p>
            </div>
          </section>

          {/* ---------------------------------------------------------------- */}
          {/* 7. PARTICIPATION: VOICES, PLEDGE + COUNTER                       */}
          {/* ---------------------------------------------------------------- */}
          <SupportActions
            voices={
              <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-stone-100" />}>
                <CitizenVoices />
              </Suspense>
            }
          />
        </main>

        {/* ------------------------------------------------------------------ */}
        {/* 8. FOOTER                                                          */}
        {/* ------------------------------------------------------------------ */}
        <footer className="bg-[#1D1636] text-white">
          <div aria-hidden="true" className="h-1 bg-gradient-to-r from-[#0F5132] via-[#F5B700] to-[#C81D25]" />
          <div className="mx-auto flex max-w-[67rem] flex-col gap-4 px-4 py-7 sm:px-6 md:flex-row md:items-center md:justify-between">
            <p className="text-base font-extrabold tracking-tight">Kokrajhar. Set the standard.</p>
            <div className="space-y-1 text-xs text-white/75 md:text-right">
              <p>
                An initiative of District Commissioner Office and Kokrajhar
                Municipal Board · with BTC and Mijing Youth Foundation
              </p>
              <p>WhatsApp and helpline numbers to be added · #ISupportHornFreeKokrajhar</p>
              <SocialLinks tone="dark" className="pt-2 md:justify-end" />
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
