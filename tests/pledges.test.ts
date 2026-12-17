import { beforeAll, describe, expect, it } from "vitest";

import { GET as exportCsv } from "@/app/api/pledges/export/route";
import { GET, POST } from "@/app/api/pledges/route";

import { makeOfficial, resetDb, signInAs, signOut } from "./helpers/db";

const post = (body: unknown) =>
  POST(new Request("http://test/api/pledges", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }));
const count = async () => (await (await GET()).json()).count;
const exportWith = (init: { token?: string; query?: string } = {}) =>
  exportCsv(
    new Request(`http://test/api/pledges/export${init.query ? `?token=${init.query}` : ""}`, {
      headers: init.token ? { authorization: `Bearer ${init.token}` } : {},
    })
  );

beforeAll(resetDb);

describe("pledge API", () => {
  it("starts at zero and numbers each Quiet Driver", async () => {
    expect(await count()).toBe(0);
    const first = await post({ name: "  Asha  ", driveFor: "my kids" });
    expect(first.status).toBe(201);
    expect(await first.json()).toEqual({ count: 1 });
    expect(await (await post({ name: "=HYPERLINK(1)" })).json()).toEqual({ count: 2 });
    expect(await count()).toBe(2);
  });

  it.each([
    ["an empty name", { name: "" }, 400],
    ["a long name", { name: "a".repeat(81) }, 400],
    ["invalid JSON", "not json", 400],
    ["an oversized body", { name: "a".repeat(3000) }, 413],
  ])("rejects %s", async (_label, body, status) => {
    expect((await post(body)).status).toBe(status);
    expect(await count()).toBe(2);
  });

  it("stores nothing when the honeypot is filled", async () => {
    expect((await post({ name: "bot", website: "spam.example" })).status).toBe(201);
    expect(await count()).toBe(2);
  });
});

describe("pledge CSV export", () => {
  it("refuses anonymous and wrong tokens", async () => {
    signOut();
    expect((await exportWith()).status).toBe(401);
    expect((await exportWith({ token: "wrong" })).status).toBe(401);
  });

  it("accepts the export token and neutralises spreadsheet formulas", async () => {
    const response = await exportWith({ token: "test-export-token" });
    expect(response.status).toBe(200);
    const csv = await response.text();
    expect(csv).toContain("1,Asha,my kids,");
    expect(csv).toContain("2,'=HYPERLINK(1),");
    expect((await exportWith({ query: "test-export-token" })).status).toBe(200);
  });

  it("accepts a signed-in official", async () => {
    await signInAs((await makeOfficial()).id);
    expect((await exportWith()).status).toBe(200);
  });
});
