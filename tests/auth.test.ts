import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { eq } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";

import { changePassword, createOfficial, login, logout, resetOfficialPassword, setOfficialActive } from "@/app/portal/actions";
import { getCurrentOfficial, requireOfficial, SESSION_COOKIE } from "@/lib/auth/session";
import { listOfficials } from "@/lib/portal/data";

import { formData, getDb, makeOfficial, PASSWORD, resetDb, schema, signInAs, signOut } from "./helpers/db";
import { nextMocks } from "./helpers/mocks";

const signIn = (email: string, password: string, next = "") => login(undefined, formData({ email, password, next }));
const official = async (id: number) =>
  (await getDb().select().from(schema.officials).where(eq(schema.officials.id, id)))[0];

beforeAll(resetDb);

describe("first admin script", () => {
  it("creates an account whose temporary password signs in", async () => {
    const { stdout } = await promisify(execFile)(
      "node",
      ["scripts/add-official.mjs", "--email", "First@Example.org", "--name", "First Admin"],
      { env: process.env }
    );
    const password = stdout.match(/quiet-road-[A-Z0-9]{4}-[A-Z0-9]{4}/)![0];
    await expect(signIn("first@example.org", password)).rejects.toThrow("redirect:/portal/account?welcome=1");
    signOut();
  });
});

describe("sign in", () => {
  it("rejects wrong passwords and unknown emails with the same message", async () => {
    const me = await makeOfficial();
    const wrong = await signIn(me.email, "nope-nope-nope");
    const unknown = await signIn("nobody@example.org", "nope-nope-nope");
    expect(wrong?.error).toBe(unknown?.error);
    expect(nextMocks.jar.size).toBe(0);
  });

  it("sets a locked-down session cookie and only stores its hash", async () => {
    const me = await makeOfficial();
    await expect(signIn(me.email, PASSWORD, "/portal/inbox")).rejects.toThrow("redirect:/portal/inbox");
    expect(nextMocks.cookieOptions.get(SESSION_COOKIE)).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/" });
    const sessions = await getDb().select().from(schema.sessions);
    expect(sessions.map((s) => s.tokenHash)).not.toContain(nextMocks.jar.get(SESSION_COOKIE));
    expect((await getCurrentOfficial())?.id).toBe(me.id);
  });

  it("never redirects off the portal", async () => {
    const me = await makeOfficial();
    await expect(signIn(me.email, PASSWORD, "//evil.example")).rejects.toThrow(/^redirect:\/portal$/);
  });

  it("locks the account after five failures", async () => {
    signOut();
    const me = await makeOfficial();
    for (let i = 0; i < 5; i++) await signIn(me.email, "nope-nope-nope");
    expect((await signIn(me.email, PASSWORD))?.error).toMatch(/too many/i);
  });

  it("signs out by deleting the session", async () => {
    const me = await makeOfficial();
    await signInAs(me.id);
    await expect(logout()).rejects.toThrow("redirect:/portal/login");
    expect(await getCurrentOfficial()).toBeNull();
  });

  it("ignores forged and expired sessions", async () => {
    nextMocks.jar.set(SESSION_COOKIE, "forged");
    expect(await getCurrentOfficial()).toBeNull();
    const me = await makeOfficial();
    await signInAs(me.id);
    await getDb().update(schema.sessions).set({ expiresAt: new Date(0) }).where(eq(schema.sessions.officialId, me.id));
    expect(await getCurrentOfficial()).toBeNull();
  });
});

describe("password change", () => {
  it("is forced on new accounts, then clears the flag", async () => {
    const me = await makeOfficial({ mustChangePassword: true });
    await signInAs(me.id);
    await expect(requireOfficial()).rejects.toThrow("redirect:/portal/account?welcome=1");

    const change = (current: string, next: string, confirm = next) =>
      changePassword(undefined, formData({ current, next, confirm }));
    expect((await change(PASSWORD, "short"))?.error).toBeDefined();
    expect((await change(PASSWORD, "A-long-password-1", "different-password"))?.error).toBeDefined();
    expect((await change("wrong-current", "A-long-password-1"))?.error).toBeDefined();
    await expect(change(PASSWORD, "A-long-password-1")).rejects.toThrow("redirect:/portal");
    expect((await official(me.id)).mustChangePassword).toBe(false);
  });
});

describe("team management", () => {
  it("is for admins only", async () => {
    await signInAs((await makeOfficial()).id);
    const form = formData({ name: "New Person", email: "new@example.org", role: "admin" });
    await expect(createOfficial(undefined, form)).rejects.toThrow(/^redirect:\/portal$/);
    await expect(resetOfficialPassword(1)).rejects.toThrow(/^redirect:\/portal$/);
    await expect(setOfficialActive(1, false)).rejects.toThrow(/^redirect:\/portal$/);
  });

  it("creates, resets and deactivates accounts", async () => {
    const admin = await makeOfficial({ role: "admin" });
    await signInAs(admin.id);
    const form = () => formData({ name: "New Person", email: "New@Example.org", role: "official" });
    expect((await createOfficial(undefined, form()))?.tempPassword).toBeDefined();
    expect((await createOfficial(undefined, form()))?.error).toMatch(/already/);

    const person = (await listOfficials()).find((o) => o.email === "new@example.org")!;
    expect(person).not.toHaveProperty("passwordHash");

    await getDb().insert(schema.sessions).values({ tokenHash: "x", officialId: person.id, expiresAt: new Date("2100-01-01") });
    expect((await resetOfficialPassword(person.id))?.tempPassword).toBeDefined();
    expect(await getDb().$count(schema.sessions, eq(schema.sessions.officialId, person.id))).toBe(0);

    expect((await setOfficialActive(admin.id, false))?.error).toBeDefined();
    expect((await setOfficialActive(person.id, false))?.success).toBeDefined();
    expect((await official(person.id)).active).toBe(false);
  });
});
