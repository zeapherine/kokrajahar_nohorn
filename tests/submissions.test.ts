import { eq } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";

import { POST } from "@/app/api/submissions/route";
import { getPublicWall, getTracking } from "@/lib/public-data";
import { REQUEST_CATEGORY_VALUES } from "@/lib/submissions";

import { formData, getDb, resetDb, schema } from "./helpers/db";
import { blobStore } from "./helpers/mocks";

const send = (fields: Record<string, string | Blob>, ip = "10.0.0.1") =>
  POST(new Request("http://test/api/submissions", { method: "POST", headers: { "x-forwarded-for": ip }, body: formData(fields) }));
const row = async (ref: string) =>
  (await getDb().select().from(schema.submissions).where(eq(schema.submissions.ref, ref)))[0];

const feedback = { kind: "feedback", sentiment: "positive", message: "Streets feel calmer already" };
const request = { kind: "request", category: REQUEST_CATEGORY_VALUES[0], message: "Need a sign near the market" };

beforeAll(resetDb);

describe("feedback and requests", () => {
  it("saves feedback as pending on the wall", async () => {
    const response = await send({ ...feedback, name: "Asha", showName: "on" });
    expect(response.status).toBe(201);
    const { ref } = await response.json();
    expect(ref).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(await row(ref)).toMatchObject({ wall: "pending", status: "new", showName: true });
  });

  it("saves a request with a pin and hashes the IP", async () => {
    const { ref } = await (await send({ ...request, lat: "26.4", lng: "90.27", phone: "+91 98765 43210" })).json();
    const saved = await row(ref);
    expect(saved).toMatchObject({ wall: "hidden", lat: 26.4, lng: 90.27 });
    expect(saved.ipHash).not.toContain("10.0.0.1");
  });

  it("keeps contact details and IP hash off the public tracking data", async () => {
    const { ref } = await (await send({ ...request, area: "Ward 3", phone: "+91 98765 43210", email: "a@example.org" })).json();
    const tracked = JSON.stringify(await getTracking(ref));
    expect(tracked).toContain("Need a sign");
    expect(tracked).not.toMatch(/98765|a@example\.org|ipHash/);
    expect(await getTracking("ZZZZ-ZZZZ")).toBeNull();
    expect((await getPublicWall(1)).items).toEqual([]);
  });

  it.each([
    ["an unknown category", { ...request, category: "bogus", area: "x" }],
    ["a request with no location", request],
    ["a short message", { ...feedback, message: "hi" }],
    ["a bad email", { ...feedback, email: "nope" }],
    ["an out-of-range latitude", { ...request, lat: "200", lng: "10" }],
  ])("rejects %s", async (_label, fields) => {
    expect((await send(fields, "10.0.0.2")).status).toBe(400);
  });

  it("stores nothing when the honeypot is filled", async () => {
    const before = await getDb().$count(schema.submissions);
    expect((await send({ ...feedback, website: "x" })).status).toBe(201);
    expect(await getDb().$count(schema.submissions)).toBe(before);
  });

  it("rate limits the seventh submission from one address", async () => {
    for (let i = 0; i < 6; i++) expect((await send(feedback, "10.9.9.9")).status).toBe(201);
    expect((await send(feedback, "10.9.9.9")).status).toBe(429);
  });
});

describe("request photos", () => {
  const jpeg = () => new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1])], "p.jpg", { type: "image/jpeg" });

  it("stores the photo privately", async () => {
    const { ref } = await (await send({ ...request, area: "Market", photo: jpeg() }, "10.0.0.3")).json();
    const { photoPath } = await row(ref);
    expect(photoPath).toContain(ref);
    expect(blobStore.get(photoPath!)?.access).toBe("private");
  });

  it("rejects a file that is not really an image", async () => {
    const fake = new File(["<script>"], "p.jpg", { type: "image/jpeg" });
    expect((await send({ ...request, area: "Market", photo: fake }, "10.0.0.3")).status).toBe(400);
  });

  it("explains when photo storage is not configured", async () => {
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    delete process.env.BLOB_READ_WRITE_TOKEN;
    try {
      expect((await send({ ...request, area: "Market", photo: jpeg() }, "10.0.0.3")).status).toBe(503);
    } finally {
      process.env.BLOB_READ_WRITE_TOKEN = token;
    }
  });
});
