"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";

import { getDb, schema } from "@/db";
import { requireOfficial } from "@/lib/auth/session";

const idSchema = z.number().int().positive();

export async function setVolunteerStatus(id: number, status: schema.VolunteerStatus) {
  const me = await requireOfficial();
  idSchema.parse(id);
  z.enum(schema.VOLUNTEER_STATUSES).parse(status);
  const db = getDb();

  const [before] = await db
    .select({ status: schema.volunteers.status })
    .from(schema.volunteers)
    .where(eq(schema.volunteers.id, id))
    .limit(1);
  if (!before || before.status === status) return;

  await db
    .update(schema.volunteers)
    .set({ status, updatedAt: new Date() })
    .where(eq(schema.volunteers.id, id));
  await db.insert(schema.volunteerEvents).values({
    volunteerId: id,
    officialId: me.id,
    type: "status",
    fromValue: before.status,
    toValue: status,
  });
  refresh();
}

const noteInput = z.object({
  id: idSchema,
  body: z.string().trim().min(1, "Write something first").max(2000, "Please keep it under 2000 characters"),
  // Logging a call usually means the volunteer has now been contacted.
  markContacted: z.boolean(),
});

export async function addVolunteerNote(
  input: z.input<typeof noteInput>
): Promise<{ error?: string; success?: string } | undefined> {
  const me = await requireOfficial();
  const parsed = noteInput.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid note" };
  const { id, body, markContacted } = parsed.data;
  const db = getDb();

  const [volunteer] = await db
    .select({ status: schema.volunteers.status })
    .from(schema.volunteers)
    .where(eq(schema.volunteers.id, id))
    .limit(1);
  if (!volunteer) return { error: "This volunteer no longer exists." };

  await db.insert(schema.volunteerEvents).values({ volunteerId: id, officialId: me.id, type: "note", body });

  const promote = markContacted && volunteer.status === "new";
  await db
    .update(schema.volunteers)
    .set({ updatedAt: new Date(), ...(promote ? { status: "contacted" as const } : {}) })
    .where(eq(schema.volunteers.id, id));
  if (promote) {
    await db.insert(schema.volunteerEvents).values({
      volunteerId: id,
      officialId: me.id,
      type: "status",
      fromValue: "new",
      toValue: "contacted",
    });
  }

  refresh();
  return { success: promote ? "Note added and marked contacted" : "Note added" };
}
