"use server";

import { and, eq, ne, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getDb, schema } from "@/db";
import {
  MIN_PASSWORD_LENGTH,
  generateTemporaryPassword,
  hashPassword,
  verifyPassword,
} from "@/lib/auth/password";
import {
  createSession,
  destroyOtherSessions,
  destroySession,
  requireAdmin,
  requireOfficial,
} from "@/lib/auth/session";

const MAX_FAILED_LOGINS = 5;
const LOCK_MINUTES = 15;

export type FormState = { error?: string; success?: string; tempPassword?: string } | undefined;

// ---------------------------------------------------------------------------
// Sign in / out
// ---------------------------------------------------------------------------

function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  // Only same-site portal paths; never "//evil.com".
  return next.startsWith("/portal") && !next.startsWith("//") ? next : "/portal";
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const db = getDb();
  const [official] = await db
    .select()
    .from(schema.officials)
    .where(eq(schema.officials.email, email))
    .limit(1);

  const genericError = { error: "That email and password don't match." };

  if (!official || !official.active) {
    // Spend similar time as a real check so response time doesn't reveal which emails exist.
    await verifyPassword(password, "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$" + "A".repeat(86));
    return genericError;
  }

  if (official.lockedUntil && official.lockedUntil > new Date()) {
    return { error: `Too many attempts. Try again after ${LOCK_MINUTES} minutes.` };
  }

  if (!(await verifyPassword(password, official.passwordHash))) {
    const failed = official.failedLogins + 1;
    await db
      .update(schema.officials)
      .set({
        failedLogins: failed >= MAX_FAILED_LOGINS ? 0 : failed,
        lockedUntil: failed >= MAX_FAILED_LOGINS ? new Date(Date.now() + LOCK_MINUTES * 60_000) : null,
      })
      .where(eq(schema.officials.id, official.id));
    return genericError;
  }

  await db
    .update(schema.officials)
    .set({ failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() })
    .where(eq(schema.officials.id, official.id));
  await createSession(official.id);

  redirect(official.mustChangePassword ? "/portal/account?welcome=1" : safeNext(formData.get("next")));
}

export async function logout() {
  await destroySession();
  redirect("/portal/login");
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireOfficial({ allowPasswordChange: true });
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next.length < MIN_PASSWORD_LENGTH) {
    return { error: `Use at least ${MIN_PASSWORD_LENGTH} characters.` };
  }
  if (next !== confirm) return { error: "The new passwords don't match." };

  const db = getDb();
  const [row] = await db
    .select({ passwordHash: schema.officials.passwordHash, mustChangePassword: schema.officials.mustChangePassword })
    .from(schema.officials)
    .where(eq(schema.officials.id, me.id))
    .limit(1);
  if (!row || !(await verifyPassword(current, row.passwordHash))) {
    return { error: "Your current password is not correct." };
  }
  if (current === next) return { error: "Pick a password different from the current one." };

  await db
    .update(schema.officials)
    .set({ passwordHash: await hashPassword(next), mustChangePassword: false })
    .where(eq(schema.officials.id, me.id));
  await destroyOtherSessions(me.id);

  if (row.mustChangePassword) redirect("/portal");
  return { success: "Password updated. Other devices have been signed out." };
}

// ---------------------------------------------------------------------------
// Submissions: status, public wall, replies and notes
// ---------------------------------------------------------------------------

const idSchema = z.number().int().positive();

async function touch(id: number) {
  await getDb()
    .update(schema.submissions)
    .set({ updatedAt: new Date() })
    .where(eq(schema.submissions.id, id));
}

export async function setStatus(id: number, status: schema.SubmissionStatus) {
  const me = await requireOfficial();
  idSchema.parse(id);
  z.enum(schema.SUBMISSION_STATUSES).parse(status);
  const db = getDb();

  const [before] = await db
    .select({ status: schema.submissions.status })
    .from(schema.submissions)
    .where(eq(schema.submissions.id, id))
    .limit(1);
  if (!before || before.status === status) return;

  await db
    .update(schema.submissions)
    .set({ status, updatedAt: new Date() })
    .where(eq(schema.submissions.id, id));
  await db.insert(schema.submissionEvents).values({
    submissionId: id,
    officialId: me.id,
    type: "status",
    fromValue: before.status,
    toValue: status,
  });
  refresh();
}

export async function setWall(id: number, wall: "published" | "hidden") {
  const me = await requireOfficial();
  idSchema.parse(id);
  z.enum(["published", "hidden"]).parse(wall);
  const db = getDb();

  const [before] = await db
    .select({ wall: schema.submissions.wall, kind: schema.submissions.kind })
    .from(schema.submissions)
    .where(eq(schema.submissions.id, id))
    .limit(1);
  // Requests carry contact details and locations of private homes: never put them on the wall.
  if (!before || before.kind !== "feedback" || before.wall === wall) return;

  await db
    .update(schema.submissions)
    .set({ wall, updatedAt: new Date() })
    .where(eq(schema.submissions.id, id));
  await db.insert(schema.submissionEvents).values({
    submissionId: id,
    officialId: me.id,
    type: "wall",
    fromValue: before.wall,
    toValue: wall,
  });
  refresh();
}

const replyInput = z.object({
  id: idSchema,
  body: z.string().trim().min(1, "Write something first").max(2000, "Please keep it under 2000 characters"),
  isPublic: z.boolean(),
  resolve: z.boolean(),
});

export async function addReply(input: z.input<typeof replyInput>): Promise<FormState> {
  const me = await requireOfficial();
  const parsed = replyInput.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid reply" };
  const { id, body, isPublic, resolve } = parsed.data;
  const db = getDb();

  const [submission] = await db
    .select({ status: schema.submissions.status })
    .from(schema.submissions)
    .where(eq(schema.submissions.id, id))
    .limit(1);
  if (!submission) return { error: "This item no longer exists." };

  await db.insert(schema.submissionEvents).values({
    submissionId: id,
    officialId: me.id,
    type: isPublic ? "reply" : "note",
    isPublic,
    body,
  });

  if (resolve && submission.status !== "resolved") {
    await db
      .update(schema.submissions)
      .set({ status: "resolved", updatedAt: new Date() })
      .where(eq(schema.submissions.id, id));
    await db.insert(schema.submissionEvents).values({
      submissionId: id,
      officialId: me.id,
      type: "status",
      fromValue: submission.status,
      toValue: "resolved",
    });
  } else {
    await touch(id);
  }

  refresh();
  return { success: isPublic ? "Reply sent" : "Note added" };
}

// ---------------------------------------------------------------------------
// Team (admins only)
// ---------------------------------------------------------------------------

const newOfficialInput = z.object({
  name: z.string().trim().min(2, "Enter a name").max(80),
  email: z.email("Enter a valid email").trim().toLowerCase(),
  role: z.enum(["admin", "official"]),
});

export async function createOfficial(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = newOfficialInput.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    role: formData.get("role"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form" };

  const db = getDb();
  const [existing] = await db
    .select({ id: schema.officials.id })
    .from(schema.officials)
    .where(eq(schema.officials.email, parsed.data.email))
    .limit(1);
  if (existing) return { error: "Someone with that email already has an account." };

  const tempPassword = generateTemporaryPassword();
  await db.insert(schema.officials).values({
    ...parsed.data,
    passwordHash: await hashPassword(tempPassword),
    mustChangePassword: true,
  });
  refresh();
  return {
    success: `Account created for ${parsed.data.name}. Share this temporary password with them privately; they'll pick their own when they first sign in.`,
    tempPassword,
  };
}

export async function resetOfficialPassword(id: number): Promise<FormState> {
  const me = await requireAdmin();
  idSchema.parse(id);
  if (id === me.id) return { error: "Change your own password from Account." };

  const tempPassword = generateTemporaryPassword();
  const db = getDb();
  await db
    .update(schema.officials)
    .set({ passwordHash: await hashPassword(tempPassword), mustChangePassword: true, failedLogins: 0, lockedUntil: null })
    .where(eq(schema.officials.id, id));
  await db.delete(schema.sessions).where(eq(schema.sessions.officialId, id));
  refresh();
  return { success: "Password reset. Share this temporary password privately.", tempPassword };
}

export async function setOfficialActive(id: number, active: boolean): Promise<FormState> {
  const me = await requireAdmin();
  idSchema.parse(id);
  if (id === me.id) return { error: "You can't deactivate your own account." };

  const db = getDb();
  if (!active) {
    // Keep at least one active admin so the team can always be managed.
    const [{ admins }] = await db
      .select({ admins: sql<number>`count(*)::int` })
      .from(schema.officials)
      .where(and(eq(schema.officials.role, "admin"), eq(schema.officials.active, true), ne(schema.officials.id, id)));
    if (admins === 0) return { error: "There must be at least one active admin." };
  }

  await db.update(schema.officials).set({ active }).where(eq(schema.officials.id, id));
  if (!active) await db.delete(schema.sessions).where(eq(schema.sessions.officialId, id));
  refresh();
  return { success: active ? "Account reactivated." : "Account deactivated and signed out." };
}
