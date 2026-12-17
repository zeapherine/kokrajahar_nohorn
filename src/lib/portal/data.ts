import "server-only";

import { and, arrayContains, asc, count, desc, eq, gte, ilike, isNotNull, ne, or, sql, type SQL } from "drizzle-orm";

import { getDb, schema } from "@/db";
import type { SubmissionKind, SubmissionStatus, VolunteerStatus } from "@/db/schema";
import { requireOfficial } from "@/lib/auth/session";

// Every function here checks the session itself, so a page or action can't forget to.

export type InboxFilters = {
  status: SubmissionStatus | "all";
  kind: SubmissionKind | "all";
  wallQueue: boolean;
  q: string;
  page: number;
};

export const INBOX_PAGE_SIZE = 30;

function likeTerm(term: string) {
  return `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

function inboxWhere(filters: Omit<InboxFilters, "page">, includeStatus = true) {
  const parts: SQL[] = [];
  if (includeStatus && filters.status !== "all") parts.push(eq(schema.submissions.status, filters.status));
  if (filters.kind !== "all") parts.push(eq(schema.submissions.kind, filters.kind));
  if (filters.wallQueue) {
    parts.push(eq(schema.submissions.kind, "feedback"), eq(schema.submissions.wall, "pending"));
  }
  const q = filters.q.trim();
  if (q) {
    const like = likeTerm(q);
    parts.push(
      or(
        ilike(schema.submissions.message, like),
        ilike(schema.submissions.area, like),
        ilike(schema.submissions.name, like),
        ilike(schema.submissions.ref, like),
        ilike(schema.submissions.phone, like)
      )!
    );
  }
  return parts.length ? and(...parts) : undefined;
}

export async function listInbox(filters: InboxFilters) {
  await requireOfficial();
  const db = getDb();
  const where = inboxWhere(filters);

  const [items, [total]] = await Promise.all([
    db
      .select({
        id: schema.submissions.id,
        ref: schema.submissions.ref,
        kind: schema.submissions.kind,
        category: schema.submissions.category,
        sentiment: schema.submissions.sentiment,
        message: schema.submissions.message,
        area: schema.submissions.area,
        name: schema.submissions.name,
        status: schema.submissions.status,
        wall: schema.submissions.wall,
        hasPhoto: sql<boolean>`${schema.submissions.photoPath} is not null`,
        createdAt: schema.submissions.createdAt,
      })
      .from(schema.submissions)
      .where(where)
      // Oldest first while triaging new items (first in, first served); newest first elsewhere.
      .orderBy(
        filters.status === "new" ? asc(schema.submissions.createdAt) : desc(schema.submissions.updatedAt)
      )
      .limit(INBOX_PAGE_SIZE)
      .offset((filters.page - 1) * INBOX_PAGE_SIZE),
    db.select({ value: count() }).from(schema.submissions).where(where),
  ]);

  return { items, total: total?.value ?? 0 };
}

export type InboxItem = Awaited<ReturnType<typeof listInbox>>["items"][number];

// Tab counts that respect the kind/search filters but not the status tab itself.
export async function inboxCounts(filters: Omit<InboxFilters, "page" | "status">) {
  await requireOfficial();
  const db = getDb();
  const [byStatus, [wallQueue]] = await Promise.all([
    db
      .select({ status: schema.submissions.status, value: count() })
      .from(schema.submissions)
      .where(inboxWhere({ ...filters, status: "all", wallQueue: false }, false))
      .groupBy(schema.submissions.status),
    db
      .select({ value: count() })
      .from(schema.submissions)
      .where(and(eq(schema.submissions.kind, "feedback"), eq(schema.submissions.wall, "pending"))),
  ]);
  const counts = Object.fromEntries(byStatus.map((r) => [r.status, r.value])) as Partial<
    Record<SubmissionStatus, number>
  >;
  return { counts, wallQueue: wallQueue?.value ?? 0 };
}

export async function getSubmissionDetail(id: number) {
  await requireOfficial();
  const db = getDb();
  const [submission] = await db
    .select()
    .from(schema.submissions)
    .where(eq(schema.submissions.id, id))
    .limit(1);
  if (!submission) return null;

  const events = await db
    .select({
      id: schema.submissionEvents.id,
      type: schema.submissionEvents.type,
      isPublic: schema.submissionEvents.isPublic,
      body: schema.submissionEvents.body,
      fromValue: schema.submissionEvents.fromValue,
      toValue: schema.submissionEvents.toValue,
      createdAt: schema.submissionEvents.createdAt,
      officialName: schema.officials.name,
    })
    .from(schema.submissionEvents)
    .leftJoin(schema.officials, eq(schema.submissionEvents.officialId, schema.officials.id))
    .where(eq(schema.submissionEvents.submissionId, id))
    .orderBy(asc(schema.submissionEvents.createdAt));

  const { ipHash: _ipHash, photoPath, ...rest } = submission;
  void _ipHash;
  return { submission: { ...rest, hasPhoto: photoPath !== null }, events };
}

export type SubmissionDetail = NonNullable<Awaited<ReturnType<typeof getSubmissionDetail>>>;

export async function getPhotoPath(id: number) {
  await requireOfficial();
  const [row] = await getDb()
    .select({ photoPath: schema.submissions.photoPath })
    .from(schema.submissions)
    .where(eq(schema.submissions.id, id))
    .limit(1);
  return row?.photoPath ?? null;
}

export async function listMapPoints() {
  await requireOfficial();
  return getDb()
    .select({
      id: schema.submissions.id,
      ref: schema.submissions.ref,
      kind: schema.submissions.kind,
      category: schema.submissions.category,
      message: schema.submissions.message,
      area: schema.submissions.area,
      status: schema.submissions.status,
      lat: schema.submissions.lat,
      lng: schema.submissions.lng,
      createdAt: schema.submissions.createdAt,
    })
    .from(schema.submissions)
    .where(and(isNotNull(schema.submissions.lat), isNotNull(schema.submissions.lng)))
    .orderBy(desc(schema.submissions.createdAt))
    .limit(1000);
}

export type MapPoint = Awaited<ReturnType<typeof listMapPoints>>[number];

const IST_DAY = sql<string>`to_char(${schema.pledges.createdAt} at time zone 'Asia/Kolkata', 'YYYY-MM-DD')`;

export async function getOverview() {
  await requireOfficial();
  const db = getDb();
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [byStatus, [pledgeTotal], [pledgeWeek], [resolvedWeek], [wallQueue], attention, sentiments] =
    await Promise.all([
      db
        .select({ status: schema.submissions.status, value: count() })
        .from(schema.submissions)
        .groupBy(schema.submissions.status),
      db.select({ value: count() }).from(schema.pledges),
      db.select({ value: count() }).from(schema.pledges).where(gte(schema.pledges.createdAt, weekAgo)),
      db
        .select({ value: count() })
        .from(schema.submissionEvents)
        .where(
          and(
            eq(schema.submissionEvents.type, "status"),
            eq(schema.submissionEvents.toValue, "resolved"),
            gte(schema.submissionEvents.createdAt, weekAgo)
          )
        ),
      db
        .select({ value: count() })
        .from(schema.submissions)
        .where(and(eq(schema.submissions.kind, "feedback"), eq(schema.submissions.wall, "pending"))),
      db
        .select({
          id: schema.submissions.id,
          kind: schema.submissions.kind,
          category: schema.submissions.category,
          message: schema.submissions.message,
          area: schema.submissions.area,
          status: schema.submissions.status,
          createdAt: schema.submissions.createdAt,
        })
        .from(schema.submissions)
        .where(or(eq(schema.submissions.status, "new"), eq(schema.submissions.status, "action")))
        .orderBy(asc(schema.submissions.createdAt))
        .limit(6),
      db
        .select({ sentiment: schema.submissions.sentiment, value: count() })
        .from(schema.submissions)
        .where(eq(schema.submissions.kind, "feedback"))
        .groupBy(schema.submissions.sentiment),
    ]);

  const counts = Object.fromEntries(byStatus.map((r) => [r.status, r.value])) as Partial<
    Record<SubmissionStatus, number>
  >;
  return {
    counts,
    pledgeTotal: pledgeTotal?.value ?? 0,
    pledgeWeek: pledgeWeek?.value ?? 0,
    resolvedWeek: resolvedWeek?.value ?? 0,
    wallQueue: wallQueue?.value ?? 0,
    attention,
    sentiments: Object.fromEntries(sentiments.map((s) => [s.sentiment ?? "none", s.value])) as Record<
      string,
      number
    >,
  };
}

export async function getPledgesPerDay(days: number) {
  await requireOfficial();
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return getDb()
    .select({ day: IST_DAY, value: count() })
    .from(schema.pledges)
    .where(gte(schema.pledges.createdAt, since))
    .groupBy(IST_DAY)
    .orderBy(IST_DAY);
}

export const PLEDGES_PAGE_SIZE = 50;

export async function listPledges(q: string, page: number) {
  await requireOfficial();
  const db = getDb();
  const term = q.trim();
  const where = term
    ? or(
        ilike(schema.pledges.name, likeTerm(term)),
        ilike(schema.pledges.driveFor, likeTerm(term)),
        /^\d+$/.test(term) ? eq(schema.pledges.id, Number(term)) : undefined
      )
    : undefined;
  const [rows, [total]] = await Promise.all([
    db
      .select()
      .from(schema.pledges)
      .where(where)
      .orderBy(desc(schema.pledges.id))
      .limit(PLEDGES_PAGE_SIZE)
      .offset((page - 1) * PLEDGES_PAGE_SIZE),
    db.select({ value: count() }).from(schema.pledges).where(where),
  ]);
  return { rows, total: total?.value ?? 0 };
}

export async function listOfficials() {
  await requireOfficial();
  return getDb()
    .select({
      id: schema.officials.id,
      name: schema.officials.name,
      email: schema.officials.email,
      role: schema.officials.role,
      active: schema.officials.active,
      mustChangePassword: schema.officials.mustChangePassword,
      lastLoginAt: schema.officials.lastLoginAt,
    })
    .from(schema.officials)
    .orderBy(desc(schema.officials.active), asc(schema.officials.name));
}

// ---------------------------------------------------------------------------
// Volunteers
// ---------------------------------------------------------------------------

export type VolunteerFilters = {
  status: VolunteerStatus | "all";
  role: string | null;
  q: string;
  page: number;
};

export const VOLUNTEERS_PAGE_SIZE = 40;

function volunteerWhere(filters: Omit<VolunteerFilters, "page">, includeStatus = true) {
  const v = schema.volunteers;
  const parts: SQL[] = [];
  if (includeStatus && filters.status !== "all") parts.push(eq(v.status, filters.status));
  if (filters.role) parts.push(arrayContains(v.roles, [filters.role]));
  const q = filters.q.trim();
  if (q) {
    const like = likeTerm(q);
    parts.push(or(ilike(v.name, like), ilike(v.phone, like), ilike(v.area, like), ilike(v.organisation, like), ilike(v.email, like))!);
  }
  return parts.length ? and(...parts) : undefined;
}

export async function listVolunteers(filters: VolunteerFilters) {
  await requireOfficial();
  const db = getDb();
  const v = schema.volunteers;
  const where = volunteerWhere(filters);
  const [items, [total]] = await Promise.all([
    db
      .select({
        id: v.id,
        name: v.name,
        phone: v.phone,
        area: v.area,
        ageGroup: v.ageGroup,
        roles: v.roles,
        organisation: v.organisation,
        status: v.status,
        createdAt: v.createdAt,
      })
      .from(v)
      .where(where)
      // New registrations oldest first (first come, first called); everything else by latest activity.
      .orderBy(filters.status === "new" ? asc(v.createdAt) : desc(v.updatedAt))
      .limit(VOLUNTEERS_PAGE_SIZE)
      .offset((filters.page - 1) * VOLUNTEERS_PAGE_SIZE),
    db.select({ value: count() }).from(v).where(where),
  ]);
  return { items, total: total?.value ?? 0 };
}

export type VolunteerListItem = Awaited<ReturnType<typeof listVolunteers>>["items"][number];

// Tab counts that respect the role/search filters but not the status tab itself.
export async function volunteerCounts(filters: Omit<VolunteerFilters, "page" | "status">) {
  await requireOfficial();
  const rows = await getDb()
    .select({ status: schema.volunteers.status, value: count() })
    .from(schema.volunteers)
    .where(volunteerWhere({ ...filters, status: "all" }, false))
    .groupBy(schema.volunteers.status);
  return Object.fromEntries(rows.map((r) => [r.status, r.value])) as Partial<Record<VolunteerStatus, number>>;
}

export async function getVolunteerDetail(id: number) {
  await requireOfficial();
  const db = getDb();
  const [volunteer] = await db.select().from(schema.volunteers).where(eq(schema.volunteers.id, id)).limit(1);
  if (!volunteer) return null;

  const [events, duplicates] = await Promise.all([
    db
      .select({
        id: schema.volunteerEvents.id,
        type: schema.volunteerEvents.type,
        body: schema.volunteerEvents.body,
        fromValue: schema.volunteerEvents.fromValue,
        toValue: schema.volunteerEvents.toValue,
        createdAt: schema.volunteerEvents.createdAt,
        officialName: schema.officials.name,
      })
      .from(schema.volunteerEvents)
      .leftJoin(schema.officials, eq(schema.volunteerEvents.officialId, schema.officials.id))
      .where(eq(schema.volunteerEvents.volunteerId, id))
      .orderBy(asc(schema.volunteerEvents.createdAt)),
    // The same phone registered more than once (people often re-submit to be sure).
    db
      .select({ id: schema.volunteers.id, name: schema.volunteers.name, createdAt: schema.volunteers.createdAt })
      .from(schema.volunteers)
      .where(and(eq(schema.volunteers.phone, volunteer.phone), ne(schema.volunteers.id, id)))
      .orderBy(asc(schema.volunteers.createdAt))
      .limit(5),
  ]);

  const { ipHash: _ipHash, ...rest } = volunteer;
  void _ipHash;
  return { volunteer: rest, events, duplicates };
}

export type VolunteerDetail = NonNullable<Awaited<ReturnType<typeof getVolunteerDetail>>>;

export async function getVolunteerSummary() {
  await requireOfficial();
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const db = getDb();
  const [byStatus, [week]] = await Promise.all([
    db.select({ status: schema.volunteers.status, value: count() }).from(schema.volunteers).groupBy(schema.volunteers.status),
    db.select({ value: count() }).from(schema.volunteers).where(gte(schema.volunteers.createdAt, weekAgo)),
  ]);
  const counts = Object.fromEntries(byStatus.map((r) => [r.status, r.value])) as Partial<Record<VolunteerStatus, number>>;
  return { counts, week: week?.value ?? 0 };
}

export async function listAllVolunteers() {
  await requireOfficial();
  return getDb().select().from(schema.volunteers).orderBy(asc(schema.volunteers.id));
}

// The time this request is being served, for "3h ago" labels. Called only after a session read,
// so the page is already request-time and the clock read can't leak into a prerendered shell.
export function requestTime() {
  return Date.now();
}
