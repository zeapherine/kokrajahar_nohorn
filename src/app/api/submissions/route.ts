import { put } from "@vercel/blob";
import { and, count, eq, gt } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "@/db";
import { REQUEST_CATEGORY_VALUES } from "@/lib/submissions";
import { detectImageType, generateRef, hashIp } from "@/lib/server-utils";

const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const RATE_LIMIT = 6;
const RATE_WINDOW_MS = 15 * 60 * 1000;

const optionalText = (max: number, message = "Too long") =>
  z.string().trim().max(max, message).optional().default("");

const coordinate = (min: number, max: number) =>
  z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : null))
    .pipe(z.number().min(min).max(max).nullable());

const contact = {
  name: optionalText(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .max(20)
    .optional()
    .default("")
    .refine((v) => v === "" || /^\+?[\d\s-]{7,18}$/.test(v), "Please enter a valid phone number"),
  email: z
    .string()
    .trim()
    .max(120)
    .optional()
    .default("")
    .refine((v) => v === "" || z.email().safeParse(v).success, "Please enter a valid email"),
};

const location = {
  area: optionalText(140, "Location description is too long"),
  lat: coordinate(-90, 90),
  lng: coordinate(-180, 180),
};

const feedbackInput = z.object({
  kind: z.literal("feedback"),
  sentiment: z.enum(schema.SENTIMENTS, "Tell us how it's going"),
  message: z.string().trim().min(5, "Please write a little more").max(1500, "Please keep it under 1500 characters"),
  showName: z.string().optional().transform((v) => v === "on" || v === "true"),
  ...location,
  ...contact,
});

const requestInput = z
  .object({
    kind: z.literal("request"),
    category: z.enum(REQUEST_CATEGORY_VALUES, "Choose what this is about"),
    message: z.string().trim().min(5, "Please describe it in a few words").max(1500, "Please keep it under 1500 characters"),
    ...location,
    ...contact,
  })
  .refine((d) => (d.lat !== null && d.lng !== null) || d.area.length > 0, {
    message: "Drop a pin on the map or describe the place",
    path: ["area"],
  });

const submissionInput = z.discriminatedUnion("kind", [feedbackInput, requestInput]);

function fail(error: string, status = 400) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_PHOTO_BYTES + 64 * 1024) return fail("That photo is too large", 413);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("Invalid form");
  }

  // Honeypot: hidden from people, often filled in by bots.
  if (String(form.get("website") ?? "")) {
    return Response.json({ ref: "THNK-YOU2" }, { status: 201 });
  }

  const fields: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (typeof value === "string") fields[key] = value;
  }

  const parsed = submissionInput.safeParse(fields);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Please check the form");
  }
  const data = parsed.data;

  const db = getDb();
  const ipHash = hashIp(request);

  try {
    const [recent] = await db
      .select({ value: count() })
      .from(schema.submissions)
      .where(
        and(
          eq(schema.submissions.ipHash, ipHash),
          gt(schema.submissions.createdAt, new Date(Date.now() - RATE_WINDOW_MS))
        )
      );
    if ((recent?.value ?? 0) >= RATE_LIMIT) {
      return fail("You've sent a lot in a short time. Please try again in a few minutes.", 429);
    }
  } catch (error) {
    console.error("Rate limit check failed", error);
    return fail("Could not send right now. Please try again.", 500);
  }

  const ref = generateRef();

  let photoPath: string | null = null;
  const photo = form.get("photo");
  if (data.kind === "request" && photo instanceof File && photo.size > 0) {
    if (photo.size > MAX_PHOTO_BYTES) return fail("That photo is too large", 413);
    const bytes = new Uint8Array(await photo.arrayBuffer());
    const type = detectImageType(bytes);
    if (!type) return fail("Please attach a JPEG, PNG or WebP photo");
    if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) {
      console.error("No Blob store connected (BLOB_STORE_ID / BLOB_READ_WRITE_TOKEN); cannot store photo");
      return fail("Photo upload isn't available right now. Remove the photo and send again.", 503);
    }
    try {
      const ext = type.split("/")[1];
      const blob = await put(`reports/${ref}.${ext}`, Buffer.from(bytes), {
        access: "private",
        addRandomSuffix: true,
        contentType: type,
      });
      photoPath = blob.pathname;
    } catch (error) {
      console.error("Photo upload failed", error);
      return fail("Could not upload the photo. Please try again.", 502);
    }
  }

  try {
    await db.insert(schema.submissions).values({
      ref,
      kind: data.kind,
      category: data.kind === "request" ? data.category : "general",
      sentiment: data.kind === "feedback" ? data.sentiment : null,
      message: data.message,
      area: data.area,
      lat: data.lat,
      lng: data.lng,
      photoPath,
      name: data.name,
      phone: data.phone,
      email: data.email,
      showName: data.kind === "feedback" ? data.showName && data.name.length > 0 : false,
      // Feedback waits for an official before it appears on the public wall; requests are never public.
      wall: data.kind === "feedback" ? "pending" : "hidden",
      ipHash,
    });
    return Response.json({ ref }, { status: 201 });
  } catch (error) {
    console.error("Failed to save submission", error);
    return fail("Could not send right now. Please try again.", 500);
  }
}
