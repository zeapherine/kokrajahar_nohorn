import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { PublicShell } from "@/components/PublicShell";
import { FACEBOOK_URL, INSTAGRAM_URL } from "@/lib/social";

export const metadata: Metadata = {
  title: "FAQs",
  description:
    "Answers about the Kokrajhar Horn-Free City Initiative: fines, volunteers, emergency vehicles, who is behind it, and how you can take part.",
  alternates: { canonical: "/faq" },
  openGraph: {
    title: "Kokrajhar Horn-Free City Initiative: FAQs",
    description: "Will I be fined? Can I volunteer? What about ambulances? Your questions, answered.",
    url: "/faq",
  },
};

const WEBSITE = "www.hornfreecitykokrajhar.org";

type Faq = {
  question: string;
  // Plain strings, so the same text feeds both the page and the search-engine data.
  answer: string;
  points?: string[];
  extra?: ReactNode;
};

const linkClass = "font-semibold text-[#0F5132] underline underline-offset-2 break-all";
const actionClass =
  "inline-flex items-center rounded-full border border-[#0F5132]/30 bg-[#FFFDF7] px-3.5 py-1.5 text-xs font-bold text-[#0F5132] transition-colors hover:border-[#0F5132]";

const FAQS: Faq[] = [
  {
    question: "What exactly is happening in Kokrajhar?",
    answer:
      "Kokrajhar is starting a community-driven Horn-Free City Initiative to reduce unnecessary honking and promote better road habits, creating a quieter, safer and more peaceful town.",
  },
  {
    question: "Will I be fined if I honk?",
    answer:
      "The initiative primarily focuses on awareness and voluntary behavioural change, not penalising citizens. Existing traffic rules and applicable laws will continue to apply.",
  },
  {
    question: "What if someone continuously honks unnecessarily?",
    answer:
      "Our volunteers will help spread awareness and encourage road users to practise patience and responsible driving.",
  },
  {
    question: "Will there be volunteers on the streets?",
    answer:
      "Yes! Trained volunteers will participate in public awareness activities, guide commuters and assist citizens in understanding the initiative.",
  },
  {
    question: "Will traffic movement or parking arrangements change?",
    answer:
      "The initiative will also promote better traffic discipline, organised parking, pedestrian safety and responsible road use in coordination with the concerned authorities.",
  },
  {
    question: "How will I know which areas are part of the initiative?",
    answer:
      "Updates about campaign locations, awareness activities and important announcements will be shared through our official website and social media pages.",
  },
  {
    question: "Where can I get authentic information and updates?",
    answer:
      "Citizens can visit our official website and follow our Facebook and Instagram pages for verified announcements, campaign updates, awareness materials and important information.",
    extra: (
      <dl className="space-y-1">
        <div>
          <dt className="inline font-bold text-[#1D1636]">Facebook: </dt>
          <dd className="inline">
            <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
              Kokrajhar Horn-Free on Facebook
            </a>
          </dd>
        </div>
        <div>
          <dt className="inline font-bold text-[#1D1636]">Instagram: </dt>
          <dd className="inline">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
              @kokrajhar_hornfree_city
            </a>
          </dd>
        </div>
        <div>
          <dt className="inline font-bold text-[#1D1636]">Website: </dt>
          <dd className="inline">
            <a href={`https://${WEBSITE}`} className={linkClass}>
              {WEBSITE}
            </a>
          </dd>
        </div>
      </dl>
    ),
  },
  {
    question: "What if I have suggestions or want to report a road-related concern?",
    answer: `You can reach out through the contact details provided on our website or official social media pages. Your suggestions and feedback will help us identify areas that need attention in our website ${WEBSITE}`,
    extra: (
      <div className="flex flex-wrap gap-2">
        <Link href="/report" className={actionClass}>
          Report a road concern →
        </Link>
        <Link href="/feedback" className={actionClass}>
          Share a suggestion →
        </Link>
      </div>
    ),
  },
  {
    question: "Can I become a volunteer?",
    answer: `Absolutely! Students, working professionals, community members and organisations are welcome to participate in awareness and outreach activities in our website ${WEBSITE}`,
    extra: (
      <Link href="/volunteer" className={actionClass}>
        Register as a volunteer →
      </Link>
    ),
  },
  {
    question: "Will schools, colleges and businesses participate?",
    answer:
      "Yes. We encourage educational institutions, businesses and community organisations to participate through awareness programmes, student support drives and public engagement activities.",
  },
  {
    question: "Will this initiative affect emergency vehicles?",
    answer:
      "No. Emergency vehicles such as ambulances and fire services must be able to use their horns and sirens when necessary. The initiative targets unnecessary honking, not essential safety communication.",
  },
  {
    question: "How long will this initiative continue?",
    answer:
      "This is intended to be a sustained civic movement, not a one-day campaign. Awareness, community participation and behavioural change will remain central to its long-term vision.",
  },
  {
    question: "Who is behind the Kokrajhar Horn-Free City Initiative?",
    answer:
      "The initiative is being undertaken in collaboration with the District Commissioner Office and Kokrajhar Municipal Board, with Mijing Youth Foundation supporting public awareness, volunteer mobilisation and community engagement.",
  },
  {
    question: "What can I personally do to make a difference?",
    answer: "",
    points: [
      "Avoid unnecessary honking.",
      "Respect pedestrians and fellow road users.",
      "Follow responsible parking and driving practices.",
      "Encourage friends and family to participate.",
    ],
  },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.points?.join(" ") ?? f.answer },
  })),
};

export default function FaqPage() {
  return (
    <PublicShell current="/faq">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }}
      />

      <div className="bg-boro-weave">
        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
          <span className="inline-block rounded-full bg-[#F5B700] px-3 py-1 text-xs font-bold text-[#1D1636]">
            Kokrajhar Horn-Free City Initiative
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Frequently asked questions</h1>
          <p className="mt-2 font-serif italic text-stone-700">
            What is changing, what it means for you and how to take part.
          </p>

          <div className="mt-6 space-y-3">
            {FAQS.map((faq, i) => (
              <details
                key={faq.question}
                open={i === 0}
                className="group rounded-xl border border-stone-200/90 bg-white shadow-sm transition-colors open:border-[#0F5132]/50"
              >
                <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl p-4 [&::-webkit-details-marker]:hidden">
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0F5132]/10 text-xs font-extrabold text-[#0F5132] group-open:bg-[#0F5132] group-open:text-white"
                  >
                    {i + 1}
                  </span>
                  <h2 className="flex-1 text-sm font-extrabold leading-snug sm:text-base">{faq.question}</h2>
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 fill-none stroke-[#C81D25] stroke-2 transition-transform [stroke-linecap:round] group-open:rotate-45"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </summary>
                <div className="space-y-3 px-4 pb-4 text-sm leading-relaxed text-stone-600 sm:pl-[3.75rem]">
                  {faq.answer && <p>{faq.answer}</p>}
                  {faq.points && (
                    <ul className="list-disc space-y-1 pl-5 marker:text-[#C81D25]">
                      {faq.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  )}
                  {faq.extra}
                </div>
              </details>
            ))}
          </div>

          <section aria-labelledby="movement-heading" className="mt-8 overflow-hidden rounded-2xl bg-[#1D1636] text-white">
            <div aria-hidden="true" className="h-1 bg-gradient-to-r from-[#0F5132] via-[#F5B700] to-[#C81D25]" />
            <div className="px-5 py-7 text-center sm:px-8">
              <h2 id="movement-heading" className="text-xl font-extrabold uppercase tracking-tight sm:text-2xl">
                This movement belongs to all of us
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/85">
                Making Kokrajhar Horn-Free is not just the responsibility of authorities or volunteers. It begins with
                every driver, pedestrian, student, shopkeeper and resident.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/85">
                Our volunteers will be on the ground to guide and assist. Our website and official social media platforms
                will keep you informed.
              </p>
              <p className="mt-4 font-serif text-base italic text-[#F5B700] sm:text-lg">
                Let&apos;s build a town where respect speaks louder than horns.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  href="/#join"
                  className="rounded-md bg-[#C81D25] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#a6171e]"
                >
                  Show your support
                </Link>
                <Link
                  href="/volunteer"
                  className="rounded-md border border-white/60 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Volunteer
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </PublicShell>
  );
}
