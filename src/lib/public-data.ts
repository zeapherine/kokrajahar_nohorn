import "server-only";

import { and, asc, desc, eq, inArray } from "drizzle-orm";

import { getDb, schema } from "@/db";

export const WALL_PAGE_SIZE = 20;

// Only published feedback and public replies: never contact details, IPs or internal notes.
export async function getPublicWall(page: number) {
  const db = getDb();
  const rows = await db
    .select({
      id: schema.submissions.id,
      sentiment: schema.submissions.sentiment,
      message: schema.submissions.message,
      area: schema.submissions.area,
      name: schema.submissions.name,
      showName: schema.submissions.showName,
      status: schema.submissions.status,
      createdAt: schema.submissions.createdAt,
    })
    .from(schema.submissions)
    .where(and(eq(schema.submissions.kind, "feedback"), eq(schema.submissions.wall, "published")))
    .orderBy(desc(schema.submissions.createdAt))
    .limit(WALL_PAGE_SIZE + 1)
    .offset((page - 1) * WALL_PAGE_SIZE);

  const items = rows.slice(0, WALL_PAGE_SIZE);
  const replies = items.length
    ? await db
        .select({
          submissionId: schema.submissionEvents.submissionId,
          body: schema.submissionEvents.body,
          createdAt: schema.submissionEvents.createdAt,
        })
        .from(schema.submissionEvents)
        .where(
          and(
            inArray(schema.submissionEvents.submissionId, items.map((i) => i.id)),
            eq(schema.submissionEvents.type, "reply"),
            eq(schema.submissionEvents.isPublic, true)
          )
        )
        .orderBy(asc(schema.submissionEvents.createdAt))
    : [];

  return {
    hasMore: rows.length > WALL_PAGE_SIZE,
    items: items.map(({ name, showName, ...item }) => ({
      ...item,
      displayName: showName && name ? name : "A Kokrajhar resident",
      replies: replies.filter((r) => r.submissionId === item.id).map(({ body, createdAt }) => ({ body, createdAt })),
    })),
  };
}

export async function getTracking(ref: string) {
  const db = getDb();
  const [s] = await db
    .select({
      id: schema.submissions.id,
      ref: schema.submissions.ref,
      kind: schema.submissions.kind,
      category: schema.submissions.category,
      sentiment: schema.submissions.sentiment,
      message: schema.submissions.message,
      area: schema.submissions.area,
      status: schema.submissions.status,
      wall: schema.submissions.wall,
      createdAt: schema.submissions.createdAt,
      updatedAt: schema.submissions.updatedAt,
    })
    .from(schema.submissions)
    .where(eq(schema.submissions.ref, ref))
    .limit(1);
  if (!s) return null;

  const events = await db
    .select({
      type: schema.submissionEvents.type,
      body: schema.submissionEvents.body,
      toValue: schema.submissionEvents.toValue,
      createdAt: schema.submissionEvents.createdAt,
    })
    .from(schema.submissionEvents)
    .where(
      and(
        eq(schema.submissionEvents.submissionId, s.id),
        inArray(schema.submissionEvents.type, ["reply", "status"])
      )
    )
    .orderBy(asc(schema.submissionEvents.createdAt));

  const { id: _id, ...rest } = s;
  void _id;
  return {
    ...rest,
    // Status changes are shown in public wording; notes are never included.
    events: events.filter((e) => e.type === "status" || e.body),
  };
}
