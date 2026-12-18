import { count } from "drizzle-orm";
import { connection } from "next/server";
import { z } from "zod";

import { getDb, schema } from "@/db";

const MAX_BODY_BYTES = 2_000;

const pledgeInput = z.object({
  name: z.string().trim().min(1, "Name is required").max(80, "Name is too long"),
  driveFor: z.string().trim().max(120, "Too long").optional().default(""),
  // Honeypot: hidden from people, often filled in by bots.
  website: z.string().optional(),
});

export async function GET() {
  await connection();
  try {
    const [row] = await getDb().select({ value: count() }).from(schema.pledges);
    return Response.json(
      { count: row?.value ?? 0 },
      { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=300" } }
    );
  } catch (error) {
    console.error("Failed to read pledge count", error);
    return Response.json({ error: "Could not load support count" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return Response.json({ error: "Request too large" }, { status: 413 });
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = pledgeInput.safeParse(json);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid support";
    return Response.json({ error: message }, { status: 400 });
  }

  const { name, driveFor, website } = parsed.data;
  if (website) {
    // Pretend success so bots don't retry, but store nothing.
    return Response.json({ count: 0 }, { status: 201 });
  }

  try {
    const [pledge] = await getDb()
      .insert(schema.pledges)
      .values({ name, driveFor })
      .returning({ id: schema.pledges.id });
    return Response.json({ count: pledge.id }, { status: 201 });
  } catch (error) {
    console.error("Failed to save pledge", error);
    return Response.json({ error: "Could not save support" }, { status: 500 });
  }
}
