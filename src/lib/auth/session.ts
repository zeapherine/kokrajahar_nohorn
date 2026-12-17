import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { and, eq, gt, ne } from "drizzle-orm";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { getDb, schema } from "@/db";

export const SESSION_COOKIE = "khf_portal";
const SESSION_DAYS = 14;

export type CurrentOfficial = {
  id: number;
  name: string;
  email: string;
  role: "admin" | "official";
  mustChangePassword: boolean;
};

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(officialId: number) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await getDb().insert(schema.sessions).values({ tokenHash: hashToken(token), officialId, expiresAt });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await getDb().delete(schema.sessions).where(eq(schema.sessions.tokenHash, hashToken(token)));
  }
  store.delete(SESSION_COOKIE);
}

export async function destroyOtherSessions(officialId: number) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  await getDb()
    .delete(schema.sessions)
    .where(and(eq(schema.sessions.officialId, officialId), ne(schema.sessions.tokenHash, hashToken(token))));
}

// Reads the session cookie and returns the signed-in official, or null. Deduplicated per request.
export const getCurrentOfficial = cache(async (): Promise<CurrentOfficial | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  // The expiry check below reads the clock: mark it as request-time work for Cache Components.
  await io();
  const [row] = await getDb()
    .select({
      id: schema.officials.id,
      name: schema.officials.name,
      email: schema.officials.email,
      role: schema.officials.role,
      mustChangePassword: schema.officials.mustChangePassword,
      active: schema.officials.active,
    })
    .from(schema.sessions)
    .innerJoin(schema.officials, eq(schema.sessions.officialId, schema.officials.id))
    .where(and(eq(schema.sessions.tokenHash, hashToken(token)), gt(schema.sessions.expiresAt, new Date())))
    .limit(1);

  if (!row || !row.active) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    mustChangePassword: row.mustChangePassword,
  };
});

// For portal pages and Server Actions: redirects to the login page when signed out.
export async function requireOfficial(options: { allowPasswordChange?: boolean } = {}) {
  const official = await getCurrentOfficial();
  if (!official) redirect("/portal/login");
  if (official.mustChangePassword && !options.allowPasswordChange) redirect("/portal/account?welcome=1");
  return official;
}

export async function requireAdmin() {
  const official = await requireOfficial();
  if (official.role !== "admin") redirect("/portal");
  return official;
}
