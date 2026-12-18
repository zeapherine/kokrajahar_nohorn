import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "600", "700"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kokrajharhornfree.org";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Kokrajhar Horn Free Town | #ISupportHornFreeKokrajhar",
    template: "%s | Kokrajhar Horn Free Town",
  },
  description:
    "A civic movement to make Kokrajhar a silent, welcoming tourist zone. Starts January 2027. An initiative of Kokrajhar Municipal Board in association with Mijing Youth Foundation.",
  keywords: [
    "Kokrajhar",
    "Horn Free Town",
    "Kokrajhar Horn Free Town",
    "ISupportHornFreeKokrajhar",
    "Kokrajhar Municipal Board",
    "Mijing Youth Foundation",
    "Silent Town",
    "Tourist Zone Kokrajhar",
    "No Horn Campaign Assam",
    "Bodoland",
  ],
  authors: [
    { name: "Kokrajhar Municipal Board" },
    { name: "Mijing Youth Foundation" },
  ],
  creator: "Kokrajhar Municipal Board",
  publisher: "Kokrajhar Municipal Board",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Kokrajhar Horn Free Town",
    title: "Kokrajhar Horn Free Town — Not Just a Rule. A Movement.",
    description:
      "A civic movement to make Kokrajhar a silent, welcoming tourist zone. Starts January 2027. Show your support, wear the sticker, volunteer, and share #ISupportHornFreeKokrajhar.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kokrajhar Horn Free Town | #ISupportHornFreeKokrajhar",
    description:
      "A civic movement to make Kokrajhar a silent, welcoming tourist zone. Starts January 2027.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${playfair.variable} scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#FFFDF7] text-[#1D1636] font-sans antialiased selection:bg-[#1D1636] selection:text-[#FFFDF7]"
      >
        {children}
      </body>
    </html>
  );
}
