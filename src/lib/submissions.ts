// Labels and options shared by the public forms, the tracking page and the portal.
// Client-safe: no server imports here.

import type { Sentiment, SubmissionKind, SubmissionStatus, WallState } from "@/db/schema";

export const KOKRAJHAR_CENTER = { lat: 26.4014, lng: 90.2716 } as const;

export const REQUEST_CATEGORIES = [
  {
    value: "no_horn_zone",
    label: "Too noisy here",
    hint: "Ask for a No Horn sign or zone",
    icon: "🔇",
  },
  {
    value: "signage",
    label: "Sign or poster",
    hint: "Missing, broken or hidden",
    icon: "🪧",
  },
  {
    value: "parking",
    label: "Parking",
    hint: "Blocked roads, unmarked bays",
    icon: "🅿️",
  },
  {
    value: "crossing",
    label: "Crossing or safety",
    hint: "Zebra crossing, speed, schools",
    icon: "🚸",
  },
  {
    value: "congestion",
    label: "Traffic jam",
    hint: "Regular congestion spot",
    icon: "🚦",
  },
  {
    value: "other",
    label: "Something else",
    hint: "Anything on our roads",
    icon: "💬",
  },
] as const;

export type RequestCategory = (typeof REQUEST_CATEGORIES)[number]["value"];

export const REQUEST_CATEGORY_VALUES = REQUEST_CATEGORIES.map((c) => c.value) as [
  RequestCategory,
  ...RequestCategory[],
];

export function categoryLabel(kind: SubmissionKind, category: string) {
  if (kind === "feedback") return "Feedback";
  return REQUEST_CATEGORIES.find((c) => c.value === category)?.label ?? "Request";
}

export function categoryIcon(kind: SubmissionKind, category: string) {
  if (kind === "feedback") return "💭";
  return REQUEST_CATEGORIES.find((c) => c.value === category)?.icon ?? "📍";
}

export const SENTIMENT_OPTIONS: { value: Sentiment; label: string; icon: string }[] = [
  { value: "positive", label: "It's working", icon: "🙂" },
  { value: "mixed", label: "Getting there", icon: "😐" },
  { value: "negative", label: "Not yet", icon: "🙁" },
];

export function sentimentMeta(sentiment: Sentiment | null) {
  return SENTIMENT_OPTIONS.find((s) => s.value === sentiment) ?? null;
}

type StatusMeta = {
  label: string;
  // What the citizen sees on the tracking page.
  publicLabel: string;
  description: string;
  pill: string;
  dot: string;
};

export const STATUS_META: Record<SubmissionStatus, StatusMeta> = {
  new: {
    label: "New",
    publicLabel: "Received",
    description: "Not reviewed yet",
    pill: "bg-[#F5B700]/25 text-[#1D1636] ring-[#F5B700]/60",
    dot: "bg-[#F5B700]",
  },
  action: {
    label: "Needs action",
    publicLabel: "Being looked into",
    description: "An issue the team is working on",
    pill: "bg-[#C81D25]/10 text-[#C81D25] ring-[#C81D25]/30",
    dot: "bg-[#C81D25]",
  },
  later: {
    label: "Saved for later",
    publicLabel: "Planned for later",
    description: "Worth doing, not right now",
    pill: "bg-[#1D1636]/8 text-[#1D1636] ring-[#1D1636]/20",
    dot: "bg-[#1D1636]",
  },
  resolved: {
    label: "Resolved",
    publicLabel: "Resolved",
    description: "Done",
    pill: "bg-[#0F5132]/10 text-[#0F5132] ring-[#0F5132]/30",
    dot: "bg-[#0F5132]",
  },
  dismissed: {
    label: "Dismissed",
    publicLabel: "Closed",
    description: "No action needed",
    pill: "bg-stone-100 text-stone-500 ring-stone-300",
    dot: "bg-stone-400",
  },
};

// Order of the inbox tabs.
export const STATUS_ORDER: SubmissionStatus[] = ["new", "action", "later", "resolved", "dismissed"];

export const WALL_META: Record<WallState, { label: string; pill: string }> = {
  pending: { label: "Awaiting approval", pill: "bg-[#F5B700]/25 text-[#1D1636] ring-[#F5B700]/60" },
  published: { label: "On the wall", pill: "bg-[#0F5132]/10 text-[#0F5132] ring-[#0F5132]/30" },
  hidden: { label: "Hidden", pill: "bg-stone-100 text-stone-500 ring-stone-300" },
};

export const REF_PATTERN = /^[A-Z2-9]{4}-[A-Z2-9]{4}$/;

export function normalizeRef(input: string) {
  const compact = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return compact.length === 8 ? `${compact.slice(0, 4)}-${compact.slice(4)}` : input.toUpperCase();
}

export function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}
