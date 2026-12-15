import React from "react";
import { Navbar } from "@/components/Navbar";
import { BrandLogo } from "@/components/BrandLogo";
import { PatternBorder } from "@/components/PatternBorder";
import { CityscapeHero } from "@/components/CityscapeHero";
import { CityscapeVision } from "@/components/CityscapeVision";
import { CultureScene } from "@/components/CultureScene";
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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar />

      <main>
        {/* SECTION 1: HERO (Page 1) */}
        <section
          id="about"
          className="bg-[#135029] text-[#FDF6E3] pt-10 sm:pt-14"
          aria-labelledby="hero-heading"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5">
              <div>
                <h1
                  id="hero-heading"
                  className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-wider text-[#FDF6E3] leading-none"
                >
                  KOKRAJHAR
                </h1>
                <p className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-[0.18em] text-[#E5A913]">
                  HORN FREE TOWN
                </p>
              </div>

              <p className="font-serif italic text-xl sm:text-2xl text-[#FDF6E3]/95 max-w-xl leading-relaxed">
                A civic movement to make Kokrajhar
                <br />a silent, welcoming tourist zone.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <span className="inline-flex items-center rounded-full bg-[#B9201D] px-5 py-2 text-xs sm:text-sm font-extrabold tracking-widest text-[#FDF6E3]">
                  STARTS JANUARY 2027
                </span>
                <a
                  href="#join"
                  className="text-sm sm:text-base font-bold text-[#E5A913] hover:underline"
                >
                  #ISupportHornFreeKokrajhar
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <BrandLogo size={200} className="w-36 h-36 sm:w-48 sm:h-48 drop-shadow-lg" />
            </div>
          </div>

          <div className="mt-6">
            <CityscapeHero />
          </div>

          <PatternBorder variant="red" />

          {/* Initiative Strip */}
          <div className="bg-[#FDF6E3] text-[#1E2923] py-4 px-4 sm:px-8 border-b border-[#135029]/10">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div>
                <span className="block text-[10px] font-bold tracking-[0.22em] text-[#B9201D]">
                  AN INITIATIVE OF
                </span>
                <span className="block text-base sm:text-lg font-extrabold tracking-widest text-[#135029]">
                  KOKRAJHAR MUNICIPAL BOARD
                </span>
              </div>
              <p className="font-serif italic text-sm sm:text-base text-[#1E2923]">
                In association with Mijing Youth Foundation
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2: VISION (Page 2) */}
        <section
          id="vision"
          className="bg-[#FDF6E3] pt-14 sm:pt-20"
          aria-labelledby="vision-heading"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8">
            <div className="mb-10 sm:mb-12">
              <h2
                id="vision-heading"
                className="text-3xl sm:text-5xl font-extrabold tracking-wider text-[#135029]"
              >
                NOT JUST A RULE.
              </h2>
              <p className="font-serif italic text-3xl sm:text-5xl font-bold text-[#B9201D] mt-1">
                A movement.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {/* Card 1: Silent Town */}
              <article className="bg-white rounded-xl shadow-sm border border-[#135029]/10 overflow-hidden flex flex-col">
                <div className="h-3.5 w-full bg-[#135029]" />
                <div className="p-8 flex flex-col items-center text-center gap-4 flex-1">
                  <div className="w-20 h-20 rounded-full border-2 border-[#135029] flex items-center justify-center">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M11 5L6 9H2V15H6L11 19V5Z" fill="#135029" />
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" stroke="#135029" strokeWidth="2" strokeLinecap="round" />
                      <line x1="4" y1="4" x2="20" y2="20" stroke="#B9201D" strokeWidth="2.4" strokeLinecap="round" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-extrabold tracking-widest text-[#135029]">
                    SILENT TOWN
                  </h3>
                  <p className="text-sm text-[#1E2923]/80">
                    Calm streets, courteous roads.
                  </p>
                </div>
              </article>

              {/* Card 2: Tourist Zone */}
              <article className="bg-white rounded-xl shadow-sm border border-[#135029]/10 overflow-hidden flex flex-col">
                <div className="h-3.5 w-full bg-[#B9201D]" />
                <div className="p-8 flex flex-col items-center text-center gap-4 flex-1">
                  <div className="w-20 h-20 rounded-full border-2 border-[#B9201D] flex items-center justify-center">
                    <svg width="42" height="42" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                      <rect x="6" y="10" width="3" height="22" fill="#15281C" />
                      <rect x="31" y="10" width="3" height="22" fill="#15281C" />
                      <circle cx="7.5" cy="9" r="2.5" fill="#E5A913" />
                      <circle cx="32.5" cy="9" r="2.5" fill="#E5A913" />
                      <rect x="8" y="12" width="24" height="10" rx="2" fill="#B9201D" stroke="#E5A913" strokeWidth="1.5" />
                      <path d="M9 32 Q20 22 31 32 Z" fill="#135029" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-extrabold tracking-widest text-[#135029]">
                    TOURIST ZONE
                  </h3>
                  <p className="text-sm text-[#1E2923]/80">
                    A town worth visiting.
                  </p>
                </div>
              </article>

              {/* Card 3: People's Movement */}
              <article className="bg-white rounded-xl shadow-sm border border-[#135029]/10 overflow-hidden flex flex-col">
                <div className="h-3.5 w-full bg-[#E5A913]" />
                <div className="p-8 flex flex-col items-center text-center gap-4 flex-1">
                  <div className="w-20 h-20 rounded-full border-2 border-[#E5A913] flex items-center justify-center">
                    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                      <circle cx="11" cy="14" r="2.5" fill="#E6B89C" />
                      <rect x="9" y="17" width="4" height="8" rx="1.5" fill="#E5A913" />
                      <circle cx="20" cy="12" r="3" fill="#E6B89C" />
                      <rect x="17.5" y="15.5" width="5" height="9.5" rx="1.5" fill="#B9201D" />
                      <circle cx="29" cy="14" r="2.5" fill="#E6B89C" />
                      <rect x="27" y="17" width="4" height="8" rx="1.5" fill="#135029" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-extrabold tracking-widest text-[#135029]">
                    PEOPLE&apos;S MOVEMENT
                  </h3>
                  <p className="text-sm text-[#1E2923]/80">
                    Citizens lead. The town follows.
                  </p>
                </div>
              </article>
            </div>
          </div>

          <div className="mt-12 bg-[#EFE6CE]">
            <CityscapeVision />
          </div>

          <PatternBorder variant="red" />
        </section>

        {/* SECTION 3: CULTURE & LAUNCH (Page 3) */}
        <section
          className="bg-[#135029] text-[#FDF6E3] pt-14 sm:pt-20"
          aria-labelledby="culture-heading"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div>
              <h2
                id="culture-heading"
                className="text-3xl sm:text-5xl font-extrabold tracking-wider text-[#FDF6E3]"
              >
                COME FOR THE CULTURE.
              </h2>
              <p className="font-serif italic text-3xl sm:text-5xl font-bold text-[#E5A913] mt-1">
                Stay for the calm.
              </p>
            </div>

            <div className="rounded-xl bg-[#B9201D] px-8 py-5 text-center shadow-lg border border-[#E5A913]/30 shrink-0">
              <span className="block text-[11px] font-bold tracking-[0.28em] text-[#E5A913]">
                STARTS
              </span>
              <span className="block text-2xl sm:text-3xl font-extrabold tracking-widest text-[#FDF6E3] mt-1">
                JANUARY
              </span>
              <span className="block text-2xl sm:text-3xl font-extrabold tracking-[0.22em] text-[#FDF6E3]">
                2027
              </span>
            </div>
          </div>

          <div className="mt-6">
            <CultureScene />
          </div>

          <PatternBorder variant="red" />
        </section>

        {/* SECTION 4: JOIN / I SUPPORT (Page 4) */}
        <section id="join" className="bg-[#FDF6E3]" aria-labelledby="join-heading">
          <PatternBorder variant="green" />

          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14 sm:py-20">
            <div className="text-center mb-12">
              <p className="text-2xl sm:text-4xl font-extrabold tracking-[0.25em] text-[#B9201D]">
                I SUPPORT
              </p>
              <h2
                id="join-heading"
                className="mt-2 text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-wider text-[#135029]"
              >
                HORN FREE KOKRAJHAR
              </h2>
            </div>

            <SupportActions />

            {/* Contact & Tagline */}
            <div
              id="contact"
              className="mt-12 pt-8 border-t border-[#135029]/15 text-center space-y-6"
            >
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-16 text-sm sm:text-base text-[#1E2923]">
                <p>
                  <span className="font-semibold">Phone / WhatsApp:</span>{" "}
                  <span className="text-[#135029] font-medium">
                    +91 3661-000-000
                  </span>
                </p>
                <p>
                  <span className="font-semibold">Website:</span>{" "}
                  <span className="text-[#135029] font-medium">
                    kokrajharhornfree.org
                  </span>
                </p>
              </div>

              <p className="font-serif italic text-xl sm:text-2xl font-bold text-[#B9201D]">
                Small habits. Big pride.
              </p>
            </div>
          </div>

          <PatternBorder variant="green" />
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#FDF6E3] py-6 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <span className="block text-[10px] font-bold tracking-[0.22em] text-[#B9201D]">
              AN INITIATIVE OF
            </span>
            <span className="block text-base sm:text-lg font-extrabold tracking-widest text-[#135029]">
              KOKRAJHAR MUNICIPAL BOARD
            </span>
          </div>
          <p className="font-serif italic text-sm sm:text-base text-[#1E2923]">
            In association with Mijing Youth Foundation
          </p>
        </div>
      </footer>
    </>
  );
}
