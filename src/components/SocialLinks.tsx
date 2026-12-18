import { FACEBOOK_URL, INSTAGRAM_URL } from "@/lib/social";

const FB_PATH =
  "M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z";
const IG_PATH =
  "M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5a4.25 4.25 0 0 0 4.25-4.25v-8.5A4.25 4.25 0 0 0 16.25 3.5h-8.5zm4.25 3.25a5.25 5.25 0 1 1 0 10.5 5.25 5.25 0 0 1 0-10.5zm0 1.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5zm5.5-2.1a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2z";

const LINKS = [
  { href: FACEBOOK_URL, label: "Facebook", aria: "Follow Horn-Free Kokrajhar on Facebook", path: FB_PATH },
  { href: INSTAGRAM_URL, label: "Instagram", aria: "Follow Horn-Free Kokrajhar on Instagram", path: IG_PATH },
];

// Light pills for white/cream backgrounds, dark pills for the footers.
export function SocialLinks({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  const pill =
    tone === "light"
      ? "border-stone-300 bg-white text-[#1D1636] shadow-sm hover:border-[#0F5132] hover:text-[#0F5132]"
      : "border-white/30 text-white hover:border-[#F5B700] hover:text-[#F5B700]";
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {LINKS.map((l) => (
        <a
          key={l.label}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={l.aria}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${pill}`}
        >
          <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
            <path d={l.path} />
          </svg>
          {l.label}
        </a>
      ))}
    </div>
  );
}
