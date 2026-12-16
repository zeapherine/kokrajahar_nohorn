import React from "react";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import { BrandLogo } from "@/components/BrandLogo";
import { PatternBorder } from "@/components/PatternBorder";
import { SupportActions } from "@/components/SupportActions";
import {
  SijouPlantIcon,
  SiphungIcon,
  ShikriAgorIcon,
  KhamIcon,
  SerjaIcon,
  JothaIcon,
  ParrowMegonIcon,
} from "@/components/BodoMotifs";

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: "Kokrajhar Horn Free Town",
    description:
      "A civic movement to make Kokrajhar a silent, welcoming tourist zone. An initiative of Kokrajhar Municipal Board in association with Mijing Youth Foundation.",
    startDate: "2027-01-01",
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: "Kokrajhar",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Kokrajhar",
        addressRegion: "Assam",
        addressCountry: "IN",
      },
    },
    organizer: {
      "@type": "GovernmentOrganization",
      name: "Kokrajhar Municipal Board",
    },
    sponsor: {
      "@type": "Organization",
      name: "Mijing Youth Foundation",
    },
  };

  const fiveElements = [
    { boro: "BAR", meaning: "Air", note: "Clean, unpolluted soundscapes across every avenue." },
    { boro: "OR", meaning: "Warmth", note: "Hospitality that welcomes every visitor with grace." },
    { boro: "HA", meaning: "Earth", note: "Grounded streets, calm schools, and peaceful homes." },
    { boro: "DWI", meaning: "Water", note: "Traffic that flows smoothly without harshness." },
    { boro: "OKHRANG", meaning: "Sky", note: "Open, serene mornings filled with birdsong." },
  ];

  const instruments = [
    {
      name: "SIPHUNG",
      role: "Long 5-Hole Bamboo Flute",
      note: "Deep, soothing melodies that remind us how gentle sound can be.",
      icon: <SiphungIcon className="w-12 h-12" />,
    },
    {
      name: "KHAM",
      role: "Two-Sided Barrel Drum",
      note: "The steady heartbeat of community rhythm and shared civic pride.",
      icon: <KhamIcon className="w-12 h-12" />,
    },
    {
      name: "SERJA",
      role: "Four-String Folk Fiddle",
      note: "Lyrical, expressive—carrying centuries of Bodo storytelling.",
      icon: <SerjaIcon className="w-12 h-12" />,
    },
    {
      name: "JOTHA",
      role: "Brass Rhythm Cymbals",
      note: "Crisp, purposeful timing—never noise, always harmony.",
      icon: <JothaIcon className="w-12 h-12" />,
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar />

      <div className="relative flex min-h-screen">
        {/* Left Dokhona-Inspired Woven Side Border */}
        <aside className="hidden lg:block shrink-0" aria-hidden="true">
          <PatternBorder orientation="vertical" variant="dokhona" />
        </aside>

        <main className="flex-1 min-w-0 overflow-x-hidden bg-boro-weave">
          {/* 1. TAPESTRY SPLIT HERO */}
          <section
            id="about"
            className="relative max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-16 sm:pt-14 sm:pb-24"
            aria-labelledby="hero-heading"
          >
            {/* Subtle floating Shikri Agor (Bagurumba butterfly) background motif */}
            <div className="pointer-events-none absolute top-8 right-10 opacity-15 animate-bagurumba hidden md:block" aria-hidden="true">
              <ShikriAgorIcon className="w-24 h-24" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-3 rounded-full bg-[#0F5132]/10 border border-[#0F5132]/25 px-4 py-1.5">
                  <SijouPlantIcon className="w-6 h-6" />
                  <span className="text-xs font-extrabold tracking-[0.18em] text-[#0F5132] uppercase">
                    Starts January 2027
                  </span>
                </div>

                <div>
                  <h1
                    id="hero-heading"
                    className="text-5xl sm:text-6xl xl:text-7xl font-extrabold tracking-tight text-[#1D1636] leading-[0.94]"
                  >
                    KOKRAJHAR
                  </h1>
                  <p className="mt-2.5 text-2xl sm:text-3xl font-extrabold tracking-[0.2em] text-[#C81D25]">
                    HORN FREE TOWN
                  </p>
                </div>

                <p className="font-serif italic text-xl sm:text-2xl text-[#1D1636]/90 leading-relaxed">
                  No unnecessary honking. Calm streets, peaceful schools, and a welcoming
                  tourist town—starting January 2027, Kokrajhar chooses patience over noise.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href="#join"
                    className="inline-flex items-center justify-center rounded-full bg-[#C81D25] hover:bg-[#A6171E] text-[#FFFDF7] px-8 py-3.5 text-sm font-extrabold tracking-widest transition-colors shadow-md"
                  >
                    TAKE THE PLEDGE
                  </a>
                  <a
                    href="#vision"
                    className="inline-flex items-center justify-center rounded-full border-2 border-[#1D1636]/25 hover:border-[#1D1636] text-[#1D1636] px-8 py-3.5 text-sm font-bold tracking-widest transition-colors"
                  >
                    EXPLORE HERITAGE
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-[#F5B700] aspect-[4/3] bg-[#1D1636]">
                  <Image
                    src="/images/kokrajhar-hero.jpg"
                    alt="Aerial illustration of Kokrajhar town with lush greenery and calm, horn-free streets"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-center"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#1D1636]/80 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-[#C81D25] px-3.5 py-1.5 text-[11px] font-extrabold tracking-widest text-[#FFFDF7] shadow-md">
                    NO HORN ZONE · 2027
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl bg-[#FFFDF7]/95 backdrop-blur-sm px-4 py-3 border border-[#1D1636]/15 shadow-lg">
                    <div className="flex items-center gap-3">
                      <ShikriAgorIcon className="w-8 h-8 shrink-0" />
                      <div>
                        <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#C81D25] uppercase">
                          Silent &amp; Welcoming
                        </p>
                        <p className="text-xs sm:text-sm font-extrabold text-[#1D1636]">
                          #ISupportHornFreeKokrajhar
                        </p>
                      </div>
                    </div>
                    <ParrowMegonIcon className="w-6 h-6 shrink-0" />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <PatternBorder variant="aronai" />

          {/* 2. THE FIVE ELEMENTS OF QUIET (BATHOU-INSPIRED) */}
          <section id="vision" className="max-w-7xl mx-auto px-4 sm:px-8 py-16 sm:py-24">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2">
                  <SijouPlantIcon className="w-6 h-6" />
                  <p className="text-xs font-extrabold tracking-[0.25em] text-[#0F5132] uppercase">
                    Rooted In Bathou Harmony
                  </p>
                </div>
                <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1D1636]">
                  The Five Elements of Quiet
                </h2>
              </div>
              <p className="font-serif italic text-lg text-[#1D1636]/75 max-w-md">
                Inspired by the five elements of Bodo philosophy—creating a town in balance
                with nature.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {fiveElements.map((el) => (
                <article
                  key={el.boro}
                  className="rounded-2xl bg-[#F4EFE2] p-6 border border-[#1D1636]/12 flex flex-col justify-between hover:border-[#C81D25]/40 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-extrabold tracking-[0.22em] text-[#C81D25]">
                        {el.boro}
                      </span>
                      <ParrowMegonIcon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-extrabold text-[#1D1636]">{el.meaning}</h3>
                    <p className="mt-2 text-sm text-[#1D1636]/80 leading-relaxed">{el.note}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 3. FROM NOISE TO MELODY (TRADITIONAL BODO INSTRUMENTS) */}
          <section className="bg-[#1D1636] text-[#FFFDF7] py-16 sm:py-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
                <p className="text-xs font-extrabold tracking-[0.25em] text-[#F5B700] uppercase">
                  Our True Soundtrack
                </p>
                <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                  From Traffic Horns to Folk Melody
                </h2>
                <p className="font-serif italic text-lg text-[#FFFDF7]/80">
                  Kokrajhar&apos;s streets belong to the warmth of Siphung, Kham, Serja, and
                  Jotha—not unnecessary honking.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {instruments.map((inst) => (
                  <article
                    key={inst.name}
                    className="rounded-2xl bg-[#FFFDF7]/5 border border-[#FFFDF7]/15 p-7 flex flex-col items-center text-center gap-4"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-[#FFFDF7] flex items-center justify-center shadow-md animate-siphung">
                      {inst.icon}
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold tracking-widest text-[#F5B700]">
                        {inst.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#FFFDF7]/70 mt-0.5">
                        {inst.role}
                      </p>
                    </div>
                    <p className="text-sm text-[#FFFDF7]/85 leading-relaxed">{inst.note}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* 4. JOIN & SUPPORT */}
          <section id="join" className="relative max-w-7xl mx-auto px-4 sm:px-8 py-16 sm:py-24">
            <div className="pointer-events-none absolute top-12 left-8 opacity-15 animate-bagurumba hidden md:block" aria-hidden="true">
              <SijouPlantIcon className="w-20 h-20" />
            </div>
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <p className="text-xs font-extrabold tracking-[0.25em] text-[#C81D25] uppercase">
                Be Part Of It
              </p>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1D1636]">
                Show Your Support
              </h2>
              <p className="font-serif italic text-lg text-[#1D1636]/75">
                Take the pledge, wear the sticker, volunteer, or share the movement.
              </p>
            </div>

            <SupportActions />
          </section>
        </main>

        {/* Right Dokhona-Inspired Woven Side Border */}
        <aside className="hidden lg:block shrink-0" aria-hidden="true">
          <PatternBorder orientation="vertical" variant="dokhona" />
        </aside>
      </div>

      <PatternBorder variant="aronai" />

      {/* 5. DEEP INDIGO HERITAGE FOOTER */}
      <footer id="contact" className="bg-[#1D1636] text-[#FFFDF7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-start">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <BrandLogo size={40} />
                <div>
                  <span className="block text-sm font-extrabold tracking-widest text-[#FFFDF7]">
                    KOKRAJHAR
                  </span>
                  <span className="block text-[10px] font-bold tracking-[0.22em] text-[#F5B700]">
                    HORN FREE TOWN
                  </span>
                </div>
              </div>
              <p className="text-sm text-[#FFFDF7]/75 max-w-xs leading-relaxed">
                A civic movement to make Kokrajhar a silent, welcoming tourist zone. Starts
                January 2027.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-extrabold tracking-[0.2em] text-[#F5B700] uppercase">
                Organizers
              </p>
              <p className="text-sm font-semibold text-[#FFFDF7]">
                Kokrajhar Municipal Board
              </p>
              <p className="text-sm text-[#FFFDF7]/75">
                In association with Mijing Youth Foundation
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-extrabold tracking-[0.2em] text-[#F5B700] uppercase">
                Spread The Word
              </p>
              <p className="text-sm font-bold text-[#FFFDF7]">
                #ISupportHornFreeKokrajhar
              </p>
              <p className="text-xs text-[#FFFDF7]/65">
                Kokrajhar, Assam, India
              </p>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
