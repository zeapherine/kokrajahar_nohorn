import { and, count, eq, gt } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "@/db";
import { hashIp } from "@/lib/server-utils";
import { AGE_VALUES, AVAILABILITY_VALUES, LANGUAGE_VALUES, ROLE_VALUES } from "@/lib/volunteers";

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 15 * 60 * 1000;

const unique = <T extends string>(values: T[]) => [...new Set(values)];

const volunteerInput = z
  .object({
    name: z.string().trim().min(2, "Please enter your name").max(80, "Name is too long"),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[\d\s-]{10,18}$/, "Please enter a valid phone number"),
    email: z
      .string()
      .trim()
      .max(120)
      .optional()
      .default("")
      .refine((v) => v === "" || z.email().safeParse(v).success, "Please enter a valid email"),
    ageGroup: z.enum(AGE_VALUES, "Choose your age group"),
    area: z.string().trim().min(2, "Tell us your locality or ward").max(120, "Locality is too long"),
    roles: z.array(z.enum(ROLE_VALUES)).min(1, "Pick at least one way to help").transform(unique),
    availability: z.array(z.enum(AVAILABILITY_VALUES)).min(1, "Tell us when you're free").transform(unique),
    languages: z.array(z.enum(LANGUAGE_VALUES)).optional().default([]).transform(unique),
    organisation: z.string().trim().max(120, "That name is too long").optional().default(""),
    message: z.string().trim().max(800, "Please keep it under 800 characters").optional().default(""),
    consent: z.literal(true, "Please agree to be contacted"),
    guardianConsent: z.boolean().optional().default(false),
    website: z.string().optional().default(""),
  })
  .refine((d) => d.ageGroup !== "under_18" || d.guardianConsent, {
    message: "Please confirm a parent or guardian knows you're volunteering",
    path: ["guardianConsent"],
  });

function fail(error: string, status = 400) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid form");
  }

  const parsed = volunteerInput.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Please check the form");
  const data = parsed.data;

  // Honeypot: hidden from people, often filled in by bots.
  if (data.website) return Response.json({ ok: true }, { status: 201 });

  const db = getDb();
  const ipHash = hashIp(request);

  try {
    const [recent] = await db
      .select({ value: count() })
      .from(schema.volunteers)
      .where(
        and(
          eq(schema.volunteers.ipHash, ipHash),
          gt(schema.volunteers.createdAt, new Date(Date.now() - RATE_WINDOW_MS))
        )
      );
    if ((recent?.value ?? 0) >= RATE_LIMIT) {
      return fail("Lots of registrations from here in a short time. Please try again in a few minutes.", 429);
    }

    await db.insert(schema.volunteers).values({
      name: data.name,
      phone: data.phone,
      email: data.email,
      ageGroup: data.ageGroup,
      area: data.area,
      roles: data.roles,
      availability: data.availability,
      languages: data.languages,
      organisation: data.organisation,
      message: data.message,
      guardianConsent: data.ageGroup === "under_18" && data.guardianConsent,
      ipHash,
    });
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Failed to save volunteer", error);
    return fail("Could not register right now. Please try again.", 500);
  }
}
