import {
  boolean,
  doublePrecision,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

// Each pledge's id doubles as the supporter's "Quiet Driver #".
export const pledges = pgTable("pledges", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  driveFor: text("drive_for").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Pledge = typeof pledges.$inferSelect;

// ---------------------------------------------------------------------------
// Officials portal
// ---------------------------------------------------------------------------

export const officials = pgTable("officials", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  // "admin" can manage the team; "official" can review submissions.
  role: text("role", { enum: ["admin", "official"] }).notNull().default("official"),
  passwordHash: text("password_hash").notNull(),
  // Set when an admin creates the account or resets the password; cleared once the official picks their own.
  mustChangePassword: boolean("must_change_password").notNull().default(true),
  active: boolean("active").notNull().default(true),
  failedLogins: integer("failed_logins").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Official = typeof officials.$inferSelect;

export const sessions = pgTable(
  "sessions",
  {
    // SHA-256 of the cookie token, so a database leak doesn't leak live sessions.
    tokenHash: text("token_hash").primaryKey(),
    officialId: integer("official_id")
      .notNull()
      .references(() => officials.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_official_idx").on(t.officialId)]
);

// ---------------------------------------------------------------------------
// Public submissions: feedback on the policy, and requests about the road.
// ---------------------------------------------------------------------------

export const SUBMISSION_KINDS = ["feedback", "request"] as const;
export const SUBMISSION_STATUSES = ["new", "action", "later", "resolved", "dismissed"] as const;
export const WALL_STATES = ["pending", "published", "hidden"] as const;
export const SENTIMENTS = ["positive", "mixed", "negative"] as const;

export type SubmissionKind = (typeof SUBMISSION_KINDS)[number];
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];
export type WallState = (typeof WALL_STATES)[number];
export type Sentiment = (typeof SENTIMENTS)[number];

export const submissions = pgTable(
  "submissions",
  {
    id: serial("id").primaryKey(),
    // Short random code citizens use to follow up, e.g. "K7QM-2XPA".
    ref: text("ref").notNull().unique(),
    kind: text("kind", { enum: SUBMISSION_KINDS }).notNull(),
    // Request category (see src/lib/submissions.ts), or "general" for feedback.
    category: text("category").notNull(),
    sentiment: text("sentiment", { enum: SENTIMENTS }),
    message: text("message").notNull(),
    area: text("area").notNull().default(""),
    lat: doublePrecision("lat"),
    lng: doublePrecision("lng"),
    // Private Vercel Blob pathname; served to officials only through /api/portal/photos.
    photoPath: text("photo_path"),
    name: text("name").notNull().default(""),
    phone: text("phone").notNull().default(""),
    email: text("email").notNull().default(""),
    // Feedback only: whether the name may be shown on the public wall.
    showName: boolean("show_name").notNull().default(false),
    status: text("status", { enum: SUBMISSION_STATUSES }).notNull().default("new"),
    // Feedback only: public wall moderation. Requests stay "hidden" (never public).
    wall: text("wall", { enum: WALL_STATES }).notNull().default("hidden"),
    ipHash: text("ip_hash").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("submissions_status_idx").on(t.status, t.createdAt),
    index("submissions_wall_idx").on(t.wall, t.createdAt),
    index("submissions_ip_idx").on(t.ipHash, t.createdAt),
  ]
);

export type Submission = typeof submissions.$inferSelect;

export const EVENT_TYPES = ["status", "wall", "reply", "note"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

// Activity timeline: every change an official makes, plus replies and internal notes.
export const submissionEvents = pgTable(
  "submission_events",
  {
    id: serial("id").primaryKey(),
    submissionId: integer("submission_id")
      .notNull()
      .references(() => submissions.id, { onDelete: "cascade" }),
    officialId: integer("official_id").references(() => officials.id, { onDelete: "set null" }),
    type: text("type", { enum: EVENT_TYPES }).notNull(),
    // Replies are public (shown on the tracking page and wall); notes and changes are internal.
    isPublic: boolean("is_public").notNull().default(false),
    body: text("body").notNull().default(""),
    fromValue: text("from_value"),
    toValue: text("to_value"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("submission_events_submission_idx").on(t.submissionId, t.createdAt)]
);

export type SubmissionEvent = typeof submissionEvents.$inferSelect;

// ---------------------------------------------------------------------------
// Volunteers: public registration, reviewed by officials in the portal.
// Option values (roles, availability, …) are defined in src/lib/volunteers.ts.
// ---------------------------------------------------------------------------

export const VOLUNTEER_STATUSES = ["new", "contacted", "active", "inactive"] as const;
export type VolunteerStatus = (typeof VOLUNTEER_STATUSES)[number];

export const volunteers = pgTable(
  "volunteers",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull().default(""),
    ageGroup: text("age_group").notNull(),
    area: text("area").notNull(),
    roles: text("roles").array().notNull().default([]),
    availability: text("availability").array().notNull().default([]),
    languages: text("languages").array().notNull().default([]),
    organisation: text("organisation").notNull().default(""),
    message: text("message").notNull().default(""),
    // Under 18 only: the volunteer confirmed a parent or guardian knows.
    guardianConsent: boolean("guardian_consent").notNull().default(false),
    status: text("status", { enum: VOLUNTEER_STATUSES }).notNull().default("new"),
    ipHash: text("ip_hash").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("volunteers_status_idx").on(t.status, t.createdAt),
    index("volunteers_phone_idx").on(t.phone),
    index("volunteers_ip_idx").on(t.ipHash, t.createdAt),
  ]
);

export type Volunteer = typeof volunteers.$inferSelect;

export const VOLUNTEER_EVENT_TYPES = ["status", "note"] as const;

// Status changes and internal notes, so the team can see who called whom.
export const volunteerEvents = pgTable(
  "volunteer_events",
  {
    id: serial("id").primaryKey(),
    volunteerId: integer("volunteer_id")
      .notNull()
      .references(() => volunteers.id, { onDelete: "cascade" }),
    officialId: integer("official_id").references(() => officials.id, { onDelete: "set null" }),
    type: text("type", { enum: VOLUNTEER_EVENT_TYPES }).notNull(),
    body: text("body").notNull().default(""),
    fromValue: text("from_value"),
    toValue: text("to_value"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("volunteer_events_volunteer_idx").on(t.volunteerId, t.createdAt)]
);
