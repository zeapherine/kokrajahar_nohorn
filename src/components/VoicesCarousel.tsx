"use client";

import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export type Voice = {
  id: number;
  message: string;
  name: string;
  area: string;
  // Made-up placeholder, drawn portrait and "Sample" tag included.
  sample?: { portrait: string };
};

// Real messages get street pictures, never portraits that could read as the person quoted.
const PHOTOS = [
  "/images/vision/civil-hospital-road-crossing.jpg",
  "/images/vision/green-zone-cycle-lane.jpg",
  "/images/vision/roundabout-zebra-crossings.jpg",
  "/images/vision/nh-117a-designated-parking.jpg",
  "/images/vision/exit-only-one-way-street.jpg",
  "/images/vision/ratan-chandra-batinga-roundabout-parking.jpg",
];

const ARROW =
  "absolute top-14 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-lg text-[#1D1636] shadow-md transition hover:bg-white active:scale-90";

const CARD = "flex h-full flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm";

export function VoicesCarousel({ voices }: { voices: Voice[] }) {
  const [viewport, embla] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps" });
  const [selected, setSelected] = useState(0);
  const [snaps, setSnaps] = useState<number[]>([]);

  useEffect(() => {
    if (!embla) return;
    const sync = () => {
      setSnaps(embla.scrollSnapList());
      setSelected(embla.selectedScrollSnap());
    };
    // Embla is only ready after mount, so read its first position on the next frame.
    const frame = requestAnimationFrame(sync);
    embla.on("select", sync).on("reInit", sync);
    return () => {
      cancelAnimationFrame(frame);
      embla.off("select", sync).off("reInit", sync);
    };
  }, [embla]);

  // With no voices at all, the invitation card takes the full width.
  const slide = voices.length ? "w-[78%] sm:w-[46%]" : "w-full";

  return (
    <div>
      <div className="relative">
        <div ref={viewport} className="overflow-hidden">
          <ul className="-ml-3 flex">
            {voices.map((voice, i) => (
              <li key={voice.id} className={`min-w-0 shrink-0 pl-3 ${slide}`}>
                <figure className={CARD}>
                  <div className="relative h-32">
                    <Image
                      src={voice.sample?.portrait ?? PHOTOS[i % PHOTOS.length]}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 78vw, 260px"
                      className="object-cover"
                      unoptimized={Boolean(voice.sample)}
                    />
                    {voice.sample && (
                      <span className="absolute left-2 top-2 rounded-full bg-[#F5B700] px-2 py-0.5 text-[10px] font-bold uppercase text-[#1D1636]">
                        Sample
                      </span>
                    )}
                  </div>
                  <blockquote className="line-clamp-3 break-words px-3 pt-3 font-serif text-sm leading-relaxed text-stone-800">
                    “{voice.message}”
                  </blockquote>
                  <figcaption className="mt-auto px-3 pb-3 pt-2 text-xs font-semibold text-[#0F5132]">
                    — {voice.name}
                    {voice.area && <span className="font-normal text-stone-500">, {voice.area}</span>}
                  </figcaption>
                </figure>
              </li>
            ))}
            <li className={`min-w-0 shrink-0 pl-3 ${slide}`}>
              <Link href="/feedback" className={`${CARD} transition-colors hover:border-[#0F5132]`}>
                <span className={`relative block ${voices.length ? "h-32" : "h-44"}`}>
                  <Image src={PHOTOS[voices.length % PHOTOS.length]} alt="" fill sizes="(max-width: 768px) 100vw, 500px" className="object-cover" />
                </span>
                <span className="block px-3 pt-3 font-serif text-sm leading-relaxed text-stone-800">
                  {voices.length ? "What would a quieter town mean to you?" : "Be the first voice. What would a quieter town mean to you?"}
                </span>
                <span className="mt-auto block px-3 pb-3 pt-2 text-xs font-bold text-[#C81D25]">Add your voice →</span>
              </Link>
            </li>
          </ul>
        </div>
        {selected > 0 && (
          <button type="button" aria-label="Previous voice" onClick={() => embla?.scrollPrev()} className={`${ARROW} left-1`}>
            ‹
          </button>
        )}
        {selected < snaps.length - 1 && (
          <button type="button" aria-label="Next voice" onClick={() => embla?.scrollNext()} className={`${ARROW} right-1`}>
            ›
          </button>
        )}
      </div>

      {snaps.length > 1 && (
        <div className="mt-2 flex justify-center">
          {snaps.map((snap, i) => (
            <button
              key={snap}
              type="button"
              aria-label={`Go to voice ${i + 1}`}
              aria-current={i === selected}
              onClick={() => embla?.scrollTo(i)}
              className="p-1.5"
            >
              <span className={`block h-2 w-2 rounded-full ${i === selected ? "bg-[#0F5132]" : "bg-stone-300"}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
