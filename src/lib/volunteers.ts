// Options and labels shared by the public volunteer form, the API and the portal.
// Client-safe: no server imports here.

import type { VolunteerStatus } from "@/db/schema";

type Option = { value: string; label: string; short?: string; hint?: string; icon?: string };

export const VOLUNTEER_ROLES = [
  { value: "junction", short: "Junctions", label: "Junction ambassador", hint: "Kindly remind drivers at busy crossings", icon: "🚦" },
  { value: "schools", short: "Schools", label: "School & college outreach", hint: "Talks, support drives and youth clubs", icon: "🎒" },
  { value: "signs", short: "Signs", label: "Signs & posters", hint: "Put up and check No Horn signs", icon: "🪧" },
  { value: "events", short: "Events", label: "Events & rallies", hint: "Launch day, walks and drives", icon: "🎉" },
  { value: "digital", short: "Online", label: "Photos & social media", hint: "Tell the story online", icon: "📸" },
  { value: "translation", short: "Translation", label: "Translation", hint: "Bodo, Assamese, Bengali and more", icon: "🗣️" },
] as const satisfies readonly Option[];

export const VOLUNTEER_AVAILABILITY = [
  { value: "weekday_mornings", label: "Weekday mornings" },
  { value: "weekday_evenings", label: "Weekday evenings" },
  { value: "weekends", label: "Weekends" },
  { value: "launch_week", label: "Launch week (1–7 Jan)" },
] as const satisfies readonly Option[];

export const VOLUNTEER_LANGUAGES = [
  { value: "bodo", label: "Bodo" },
  { value: "assamese", label: "Assamese" },
  { value: "bengali", label: "Bengali" },
  { value: "hindi", label: "Hindi" },
  { value: "english", label: "English" },
  { value: "santali", label: "Santali" },
] as const satisfies readonly Option[];

export const AGE_GROUPS = [
  { value: "under_18", label: "Under 18" },
  { value: "18_25", label: "18–25" },
  { value: "26_40", label: "26–40" },
  { value: "41_60", label: "41–60" },
  { value: "60_plus", label: "60+" },
] as const satisfies readonly Option[];

type Values<T extends readonly { value: string }[]> = T[number]["value"];
export type VolunteerRole = Values<typeof VOLUNTEER_ROLES>;

function valuesOf<T extends readonly { value: string }[]>(list: T) {
  return list.map((o) => o.value) as [Values<T>, ...Values<T>[]];
}

export const ROLE_VALUES = valuesOf(VOLUNTEER_ROLES);
export const AVAILABILITY_VALUES = valuesOf(VOLUNTEER_AVAILABILITY);
export const LANGUAGE_VALUES = valuesOf(VOLUNTEER_LANGUAGES);
export const AGE_VALUES = valuesOf(AGE_GROUPS);

function labelFrom(list: readonly Option[], value: string) {
  return list.find((o) => o.value === value)?.label ?? value;
}

export const roleLabel = (v: string) => labelFrom(VOLUNTEER_ROLES, v);
export const roleIcon = (v: string) => VOLUNTEER_ROLES.find((o) => o.value === v)?.icon ?? "🙋";
export const availabilityLabel = (v: string) => labelFrom(VOLUNTEER_AVAILABILITY, v);
export const languageLabel = (v: string) => labelFrom(VOLUNTEER_LANGUAGES, v);
export const ageLabel = (v: string) => labelFrom(AGE_GROUPS, v);

export const VOLUNTEER_STATUS_META: Record<
  VolunteerStatus,
  { label: string; description: string; pill: string; dot: string }
> = {
  new: {
    label: "New",
    description: "Registered, not contacted yet",
    pill: "bg-[#F5B700]/25 text-[#1D1636] ring-[#F5B700]/60",
    dot: "bg-[#F5B700]",
  },
  contacted: {
    label: "Contacted",
    description: "We've called or messaged them",
    pill: "bg-[#1D1636]/8 text-[#1D1636] ring-[#1D1636]/20",
    dot: "bg-[#1D1636]",
  },
  active: {
    label: "Active",
    description: "Onboarded and volunteering",
    pill: "bg-[#0F5132]/10 text-[#0F5132] ring-[#0F5132]/30",
    dot: "bg-[#0F5132]",
  },
  inactive: {
    label: "Inactive",
    description: "Not a fit right now, or stepped back",
    pill: "bg-stone-100 text-stone-500 ring-stone-300",
    dot: "bg-stone-400",
  },
};

export const VOLUNTEER_STATUS_ORDER: VolunteerStatus[] = ["new", "contacted", "active", "inactive"];

// WhatsApp deep link; assumes an Indian mobile when no country code is given.
export function whatsappLink(phone: string, text?: string) {
  const digits = phone.replace(/\D/g, "");
  const base = `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
