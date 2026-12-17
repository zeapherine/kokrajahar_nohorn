import { sql } from "drizzle-orm";

import { getDb, schema } from "@/db";
import { hashPassword } from "@/lib/auth/password";
import { createSession, SESSION_COOKIE } from "@/lib/auth/session";

import { nextMocks } from "./mocks";

export { getDb, schema };

export async function resetDb() {
  await getDb().execute(
    sql`truncate pledges, officials, sessions, submissions, submission_events, volunteers, volunteer_events restart identity cascade`
  );
  nextMocks.jar.clear();
}

export const PASSWORD = "Test-password-123";

export async function makeOfficial(overrides: Partial<typeof schema.officials.$inferInsert> = {}) {
  const [official] = await getDb()
    .insert(schema.officials)
    .values({
      email: `official-${crypto.randomUUID()}@example.org`,
      name: "Test Official",
      role: "official",
      mustChangePassword: false,
      passwordHash: await hashPassword(PASSWORD),
      ...overrides,
    })
    .returning();
  return official;
}

export async function signInAs(officialId: number) {
  nextMocks.jar.delete(SESSION_COOKIE);
  await createSession(officialId);
}

export function signOut() {
  nextMocks.jar.clear();
}

export function formData(fields: Record<string, string | Blob>) {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) form.append(key, value);
  return form;
}
