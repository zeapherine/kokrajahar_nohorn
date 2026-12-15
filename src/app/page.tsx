import React from "react";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import { BrandLogo } from "@/components/BrandLogo";
import { PatternBorder } from "@/components/PatternBorder";
import { SupportActions } from "@/components/SupportActions";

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

  const pillars = [
    {
      num: "01",
      title: "SILENT TOWN",
      subtitle: "Calm streets, courteous roads.",
      description:
        "Reducing unnecessary honking creates healthier neighborhoods, calmer schools, and stress-free daily commutes for everyone.",
      accent: "bg-[#135029]",
    },
    {
      num: "02",
      title: "TOURIST ZONE",
      subtitle: "A town worth visiting.",
      description:
        "Peaceful avenues let Kokrajhar's natural greenery, local markets, and Bodo cultural heritage shine for every visitor.",
      accent: "bg-[#B9201D]",
    },
    {
      num: "03",
      title: "PEOPLE'S MOVEMENT",
      subtitle: "Citizens lead. The town follows.",
      description:
        "Drivers, commuters, and youth organizations uniting around a shared civic habit—because lasting change starts with us.",
      accent: "bg-[#E5A913]",
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar />

      <main>
        {/* 1. FULL-BLEED CINEMATIC HERO */}
        <section
          id="about"
          className="relative min-h-[580px] sm:min-h-[640px] flex items-center text-[#FDF6E3] overflow-hidden"
          aria-labelledby="hero-heading"
        >
          <Image
            src="/images/kokrajhar-hero.jpg"
            alt="Aerial illustration of Kokrajhar town with lush greenery and calm streets"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0D3B1E]/95 via-[#0D3B1E]/80 to-[#0D3B1E]/35"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2.5 rounded-full bg-[#B9201D] px-4 py-1.5 text-xs font-extrabold tracking-[0.2em] text-[#FDF6E3] shadow-md">
                STARTS JANUARY 2027
              </div>

              <div>
                <h1
                  id="hero-heading"
                  className="text-5xl sm:text-7xl lg:text-8xl font-extrabold tracking-tight text-[#FDF6E3] leading-[0.92]"
                >
                  KOKRAJHAR
                </h1>
                <p className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-[0.18em] text-[#E5A913]">
                  HORN FREE TOWN
                </p>
              </div>

              <p className="font-serif italic text-xl sm:text-2xl text-[#FDF6E3]/95 max-w-xl leading-relaxed">
                A civic movement to make Kokrajhar a silent, welcoming tourist zone.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#join"
                  className="inline-flex items-center justify-center rounded-full bg-[#E5A913] hover:bg-[#cfa010] text-[#15281C] px-8 py-3.5 text-sm font-extrabold tracking-widest transition-colors shadow-lg"
                >
                  I SUPPORT THIS
                </a>
                <a
                  href="#vision"
                  className="inline-flex items-center justify-center rounded-full bg-[#FDF6E3]/10 backdrop-blur-sm border border-[#FDF6E3]/30 hover:border-[#E5A913] text-[#FDF6E3] px-6 py-3.5 text-sm font-bold tracking-wider transition-colors"
                >
                  READ THE VISION
                </a>
              </div>
            </div>

            {/* Floating Glassmorphic Initiative Card */}
            <div className="lg:col-span-5 flex lg:justify-end">
              <div className="w-full max-w-sm rounded-2xl bg-[#FDF6E3]/95 text-[#1E2923] p-6 shadow-2xl border border-[#FDF6E3] space-y-4">
                <div className="flex items-center gap-3.5">
                  <BrandLogo size={48} />
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.22em] text-[#B9201D]">
                      AN INITIATIVE OF
                    </p>
                    <p className="text-sm font-extrabold tracking-wider text-[#135029]">
                      KOKRAJHAR MUNICIPAL BOARD
                    </p>
                  </div>
                </div>
                <div className="h-px bg-[#135029]/15" />
                <p className="font-serif italic text-sm text-[#1E2923]/80">
                  In association with Mijing Youth Foundation
                </p>
                <p className="text-xs font-extrabold tracking-wider text-[#135029]">
                  #ISupportHornFreeKokrajhar
                </p>
              </div>
            </div>
          </div>
        </section>

        <PatternBorder variant="aronai" />

        {/* 2. EDITORIAL MANIFESTO & NUMBERED PILLARS */}
        <section
          id="vision"
          className="bg-[#FDF6E3] py-16 sm:py-24"
          aria-labelledby="vision-heading"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <span className="text-xs font-extrabold tracking-[0.25em] text-[#B9201D] uppercase">
                Why Horn-Free?
              </span>
              <h2
                id="vision-heading"
                className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#135029] leading-tight"
              >
                NOT JUST A RULE.
                <span className="block font-serif italic text-[#B9201D] font-bold mt-1">
                  A movement.
                </span>
              </h2>
              <p className="text-base text-[#1E2923]/80 leading-relaxed max-w-md">
                Quiet streets are built by everyday courtesy. Together we are shaping a calmer, more welcoming Kokrajhar for residents and visitors alike.
              </p>
            </div>

            <div className="lg:col-span-7 space-y-6">
              {pillars.map((pillar) => (
                <article
                  key={pillar.num}
                  className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#135029]/10 flex flex-col sm:flex-row gap-6 items-start hover:shadow-md transition-shadow"
                >
                  <div
                    className={`w-14 h-14 rounded-xl ${pillar.accent} text-[#FDF6E3] flex items-center justify-center text-xl font-extrabold shrink-0`}
                  >
                    {pillar.num}
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg sm:text-xl font-extrabold tracking-wider text-[#135029]">
                      {pillar.title}
                    </h3>
                    <p className="font-serif italic text-sm font-semibold text-[#B9201D]">
                      {pillar.subtitle}
                    </p>
                    <p className="text-sm sm:text-base text-[#1E2923]/80 leading-relaxed pt-1">
                      {pillar.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. CULTURE & CALM BANNER */}
        <section
          className="bg-[#135029] text-[#FDF6E3]"
          aria-labelledby="culture-heading"
        >
          <PatternBorder variant="red" />
          <div className="max-w-5xl mx-auto px-4 sm:px-8 py-16 sm:py-24 text-center space-y-6">
            <span className="inline-block rounded-full border border-[#E5A913]/40 px-4 py-1 text-xs font-bold tracking-[0.25em] text-[#E5A913]">
              JANUARY 2027
            </span>
            <h2
              id="culture-heading"
              className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#FDF6E3]"
            >
              COME FOR THE CULTURE.
            </h2>
            <p className="font-serif italic text-3xl sm:text-5xl font-bold text-[#E5A913]">
              Stay for the calm.
            </p>
          </div>
          <PatternBorder variant="green" />
        </section>

        {/* 4. JOIN & CONTACT */}
        <section id="join" className="bg-[#FDF6E3] py-16 sm:py-24" aria-labelledby="join-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-8">
            <div className="text-center mb-12">
              <p className="text-xl sm:text-3xl font-extrabold tracking-[0.25em] text-[#B9201D]">
                I SUPPORT
              </p>
              <h2
                id="join-heading"
                className="mt-2 text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#135029]"
              >
                HORN FREE KOKRAJHAR
              </h2>
            </div>

            <SupportActions />

            <div
              id="contact"
              className="mt-14 pt-8 border-t border-[#135029]/15 text-center space-y-5"
            >
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-16 text-sm sm:text-base text-[#1E2923]">
                <p>
                  <span className="font-semibold">Phone / WhatsApp:</span>{" "}
                  <span className="text-[#135029] font-medium">+91 3661-000-000</span>
                </p>
                <p>
                  <span className="font-semibold">Website:</span>{" "}
                  <span className="text-[#135029] font-medium">kokrajharhornfree.org</span>
                </p>
              </div>

              <p className="font-serif italic text-xl sm:text-2xl font-bold text-[#B9201D]">
                Small habits. Big pride.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#15281C] text-[#FDF6E3] py-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="block text-[10px] font-bold tracking-[0.22em] text-[#E5A913]">
              AN INITIATIVE OF
            </span>
            <span className="block text-base sm:text-lg font-extrabold tracking-widest text-[#FDF6E3]">
              KOKRAJHAR MUNICIPAL BOARD
            </span>
          </div>
          <p className="font-serif italic text-sm sm:text-base text-[#FDF6E3]/80">
            In association with Mijing Youth Foundation
          </p>
        </div>
      </footer>
    </>
  );
}
