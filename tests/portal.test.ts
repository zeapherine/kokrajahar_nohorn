import { beforeAll, describe, expect, it } from "vitest";

import { GET as getPhoto } from "@/app/api/portal/photos/[id]/route";
import { addReply, setStatus, setWall } from "@/app/portal/actions";
import {
  getOverview,
  getPledgesPerDay,
  getSubmissionDetail,
  inboxCounts,
  listInbox,
  listMapPoints,
  listPledges,
} from "@/lib/portal/data";
import { getPublicWall, getTracking } from "@/lib/public-data";

import { getDb, makeOfficial, resetDb, schema, signInAs, signOut } from "./helpers/db";
import { blobStore } from "./helpers/mocks";

const inbox = { status: "all" as const, kind: "all" as const, wallQueue: false, q: "", page: 1 };
const photo = (id: number) => getPhoto(new Request("http://test"), { params: Promise.resolve({ id: String(id) }) });

beforeAll(async () => {
  await resetDb();
  await getDb().insert(schema.submissions).values([
    { ref: "AAAA-2222", kind: "feedback", category: "general", sentiment: "positive", message: "Lovely and quiet", name: "Hidden Name", wall: "pending" },
    { ref: "BBBB-3333", kind: "request", category: "signage", message: "Sign please", phone: "+91 90000 00000", lat: 26.4, lng: 90.27, photoPath: "reports/b.jpg" },
  ]);
  await getDb().insert(schema.pledges).values({ name: "Asha", driveFor: "peace" });
  blobStore.set("reports/b.jpg", { body: Buffer.from("img"), contentType: "image/jpeg", access: "private" });
});

describe("portal access", () => {
  it("refuses anonymous reads and writes", async () => {
    signOut();
    for (const call of [
      () => listInbox(inbox),
      () => inboxCounts(inbox),
      () => getSubmissionDetail(1),
      () => listMapPoints(),
      () => getOverview(),
      () => getPledgesPerDay(7),
      () => listPledges("", 1),
      () => setStatus(1, "resolved"),
      () => setWall(1, "published"),
      () => addReply({ id: 1, body: "x", isPublic: true, resolve: false }),
    ]) {
      await expect(call()).rejects.toThrow("redirect:/portal/login");
    }
    expect((await photo(2)).status).toBe(401);
  });
});

describe("triage", () => {
  beforeAll(async () => signInAs((await makeOfficial()).id));

  it("lists, searches and counts", async () => {
    expect((await listInbox(inbox)).total).toBe(2);
    expect((await listInbox({ ...inbox, q: "sign" })).items[0].ref).toBe("BBBB-3333");
    expect((await listInbox({ ...inbox, wallQueue: true })).total).toBe(1);
    expect(await inboxCounts(inbox)).toEqual({ counts: { new: 2 }, wallQueue: 1 });
    expect(await listMapPoints()).toHaveLength(1);
    expect((await listPledges("asha", 1)).total).toBe(1);
    expect((await listPledges("1", 1)).total).toBe(1);
    expect(await getPledgesPerDay(7)).toEqual([{ day: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/), value: 1 }]);
    expect(await getOverview()).toMatchObject({ pledgeTotal: 1, wallQueue: 1, sentiments: { positive: 1 } });
  });

  it("publishes feedback but never requests", async () => {
    await setWall(1, "published");
    await setWall(2, "published");
    const wall = await getPublicWall(1);
    expect(wall.items.map((i) => i.message)).toEqual(["Lovely and quiet"]);
    expect(wall.items[0].displayName).toBe("A Kokrajhar resident");
  });

  it("shows public replies and keeps internal notes private", async () => {
    await addReply({ id: 1, body: "Thank you!", isPublic: true, resolve: true });
    await addReply({ id: 1, body: "SECRET NOTE", isPublic: false, resolve: false });
    const publicData = JSON.stringify([await getPublicWall(1), await getTracking("AAAA-2222")]);
    expect(publicData).toContain("Thank you!");
    expect(publicData).not.toContain("SECRET NOTE");
    const detail = await getSubmissionDetail(1);
    expect(detail?.submission.status).toBe("resolved");
    expect(detail?.submission).not.toHaveProperty("ipHash");
    expect((await getOverview()).resolvedWeek).toBe(1);
  });

  it("records status changes once", async () => {
    await setStatus(2, "action");
    await setStatus(2, "action");
    expect((await getSubmissionDetail(2))?.events).toHaveLength(1);
    await expect(setStatus(2, "bogus" as never)).rejects.toThrow();
  });

  it("serves request photos to officials only", async () => {
    const response = await photo(2);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/jpeg");
    expect((await photo(1)).status).toBe(404);
  });
});
