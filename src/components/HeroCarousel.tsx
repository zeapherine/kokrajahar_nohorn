"use client";

import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { useEffect, useState } from "react";

type Slide = { src: string; alt: string; caption: string };

const SLIDES: Slide[] = [
  {
    src: "/images/vision/green-zone-cycle-lane.jpg",
    alt: "A calm Kokrajhar street with a painted green zone cycle lane",
    caption: "Green zones for cyclists and walkers",
  },
  {
    src: "/images/vision/rnb-hospital-food-corner.jpg",
    alt: "People enjoying a quiet food corner beside RNB Hospital",
    caption: "Quiet streets around our hospitals",
  },
  {
    src: "/images/vision/roundabout-zebra-crossings.jpg",
    alt: "A roundabout with fresh zebra crossings and pedestrian signs",
    caption: "Clear crossings at every junction",
  },
  {
    src: "/images/vision/no-entry-e-rickshaw-junction.jpg",
    alt: "Junction with no-entry signs for e-rickshaws and a keep-left sign",
    caption: "Smarter routes for e-rickshaws",
  },
  {
    src: "/images/vision/entry-only-one-way-street.jpg",
    alt: "A one-way market street marked Entry Only",
    caption: "One-way streets that flow calmly",
  },
  {
    src: "/images/vision/exit-only-one-way-street.jpg",
    alt: "A neighbourhood lane marked Exit Only with a no-entry sign",
    caption: "Less honking, more patience",
  },
  {
    src: "/images/vision/civil-hospital-road-crossing.jpg",
    alt: "Tree-lined road near the Civil Hospital with a pedestrian crossing",
    caption: "Silence zones near the Civil Hospital",
  },
  {
    src: "/images/vision/ratan-chandra-batinga-roundabout-parking.jpg",
    alt: "Prem Ratan Chandra Batinga roundabout with marked small vehicle parking",
    caption: "Marked parking keeps traffic moving",
  },
  {
    src: "/images/vision/nh-117a-designated-parking.jpg",
    alt: "NH 117A in Kokrajhar with designated yellow-line parking",
    caption: "Orderly parking along NH 117A",
  },
];

const ARROW =
  "absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1D1636] shadow-lg transition duration-300 hover:bg-white active:scale-90";

// The centre slide is as wide as the page column, so it lines up with the sections below.
const SLIDE_WIDTH =
  "[--slide:calc(100%-2rem)] sm:[--slide:min(calc(100%-3rem),64rem)]";

function Chevron({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function HeroCarousel() {
  // Embla moves the track with transforms, so the loop has no visible seam.
  // A soft glide that still leaves each photo resting between the 3.5s advances.
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, duration: 30 });
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const paused = hovered || focused || dragging;

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setActive(emblaApi.selectedScrollSnap());
    const onDown = () => setDragging(true);
    const onUp = () => setDragging(false);
    emblaApi.on("select", onSelect).on("reInit", onSelect).on("pointerDown", onDown).on("pointerUp", onUp);
    return () => {
      emblaApi.off("select", onSelect).off("reInit", onSelect).off("pointerDown", onDown).off("pointerUp", onUp);
    };
  }, [emblaApi]);

  return (
    <section
      className={`bg-white py-10 ${SLIDE_WIDTH}`}
      aria-roledescription="carousel"
      aria-labelledby="vision-heading"
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
    >
      <h2 id="vision-heading" className="px-4 text-center text-xl font-extrabold uppercase tracking-tight text-[#1D1636] sm:text-2xl">
        Envisioned Kokrajhar
      </h2>

      <div
        className="relative mt-6"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <div ref={emblaRef} className="cursor-grab overflow-hidden active:cursor-grabbing">
          <div className="flex touch-pan-y touch-pinch-zoom">
            {SLIDES.map((slide, i) => (
              <div
                key={slide.src}
                className="mr-2 w-(--slide) shrink-0 sm:mr-4"
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${SLIDES.length}`}
              >
                <div
                  className={`relative aspect-[16/10] overflow-hidden rounded-xl bg-[#0F5132] transition-[transform,opacity] duration-900 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:aspect-[12/5] ${
                    i === active ? "scale-100 opacity-100" : "scale-90 opacity-50 motion-reduce:scale-100"
                  }`}
                >
                  <Image
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    sizes="(max-width: 1072px) 100vw, 1024px"
                    // The centre photo drifts closer while it is on screen.
                    className={`object-cover transition-transform duration-[4200ms] ease-out motion-reduce:transition-none ${
                      i === active ? "scale-110 motion-reduce:scale-100" : "scale-100"
                    }`}
                    draggable={false}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <button type="button" onClick={() => emblaApi?.scrollPrev()} aria-label="Previous photo" className={`${ARROW} left-[calc((100%-var(--slide))/2+0.5rem)]`}>
          <Chevron d="M15 5l-7 7 7 7" />
        </button>
        <button type="button" onClick={() => emblaApi?.scrollNext()} aria-label="Next photo" className={`${ARROW} right-[calc((100%-var(--slide))/2+0.5rem)]`}>
          <Chevron d="M9 5l7 7-7 7" />
        </button>
      </div>

      <p
        key={active}
        className="mt-3 px-4 text-center text-sm text-stone-600 motion-safe:animate-countdown-tick"
      >
        {SLIDES[active].caption}
      </p>

      {/* The active dot fills up; when it is full the carousel moves on. */}
      <div className="mt-3 flex justify-center gap-1.5">
        {SLIDES.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => emblaApi?.scrollTo(i)}
            aria-label={`Show photo ${i + 1}: ${slide.caption}`}
            aria-current={i === active}
            className={`relative h-1.5 overflow-hidden rounded-full bg-[#1D1636]/15 transition-all duration-500 ${
              i === active ? "w-10" : "w-1.5 hover:bg-[#1D1636]/40"
            }`}
          >
            {i === active && (
              <span
                aria-hidden="true"
                onAnimationEnd={() => emblaApi?.scrollNext()}
                style={{ animationPlayState: paused || !emblaApi ? "paused" : "running" }}
                className="absolute inset-0 origin-left bg-[#0F5132] animate-carousel-progress motion-reduce:animate-none"
              />
            )}
          </button>
        ))}
      </div>
    </section>
  );
}
