import { beforeAll, describe, expect, it } from "vitest";

import { GET as exportCsv } from "@/app/api/portal/volunteers/export/route";
import { POST } from "@/app/api/volunteers/route";
import { addVolunteerNote, setVolunteerStatus } from "@/app/portal/(app)/volunteers/actions";
import {
  getVolunteerDetail,
  getVolunteerSummary,
  listVolunteers,
  volunteerCounts,
} from "@/lib/portal/data";

import { getDb, makeOfficial, resetDb, schema, signInAs, signOut } from "./helpers/db";

const volunteer = {
  name: "Ravi",
  phone: "+91 98765 11111",
  ageGroup: "18_25",
  area: "Ward 3",
  roles: ["junction", "signs", "signs"],
  availability: ["weekends"],
  consent: true,
};
const register = (body: object, ip = "10.0.0.1") =>
  POST(
    new Request("http://test/api/volunteers", {
      method: "POST",
      headers: { "x-forwarded-for": ip, "content-type": "application/json" },
      body: JSON.stringify(body),
    })
  );
const all = { status: "all" as const, role: null, q: "", page: 1 };

beforeAll(resetDb);

describe("volunteer registration", () => {
  it("saves a volunteer with duplicate roles removed", async () => {
    expect((await register(volunteer)).status).toBe(201);
    const [saved] = await getDb().select().from(schema.volunteers);
    expect(saved.roles).toEqual(["junction", "signs"]);
    expect(saved.status).toBe("new");
  });

  it("requires guardian consent under 18", async () => {
    const kid = { ...volunteer, ageGroup: "under_18", phone: "+91 98765 22222" };
    expect((await register(kid)).status).toBe(400);
    expect((await register({ ...kid, guardianConsent: true })).status).toBe(201);
  });

  it.each([
    ["no consent", { consent: false }],
    ["an unknown role", { roles: ["hacker"] }],
    ["a bad phone", { phone: "12" }],
  ])("rejects %s", async (_label, patch) => {
    expect((await register({ ...volunteer, ...patch })).status).toBe(400);
  });

  it("rate limits the sixth registration from one address", async () => {
    for (let i = 0; i < 5; i++) expect((await register(volunteer, "10.8.8.8")).status).toBe(201);
    expect((await register(volunteer, "10.8.8.8")).status).toBe(429);
  });
});

describe("volunteers in the portal", () => {
  it("is closed to anonymous visitors", async () => {
    signOut();
    expect((await exportCsv()).status).toBe(401);
    await expect(listVolunteers(all)).rejects.toThrow("redirect:/portal/login");
    await expect(setVolunteerStatus(1, "active")).rejects.toThrow("redirect:/portal/login");
    await expect(addVolunteerNote({ id: 1, body: "x", markContacted: false })).rejects.toThrow("redirect:/portal/login");
  });

  it("lists, filters, notes and changes status", async () => {
    await signInAs((await makeOfficial()).id);
    expect((await listVolunteers(all)).total).toBe(7);
    expect((await listVolunteers({ ...all, role: "junction", q: "22222" })).total).toBe(1);
    expect((await listVolunteers({ ...all, q: "%" })).total).toBe(0);

    await addVolunteerNote({ id: 1, body: "Called", markContacted: true });
    await setVolunteerStatus(1, "active");
    const detail = await getVolunteerDetail(1);
    expect(detail?.volunteer.status).toBe("active");
    expect(detail?.volunteer).not.toHaveProperty("ipHash");
    expect(detail?.events.map((e) => e.type)).toEqual(["note", "status", "status"]);
    expect(detail?.duplicates.length).toBeGreaterThan(0);
    expect((await volunteerCounts({ role: null, q: "" })).active).toBe(1);
    expect((await getVolunteerSummary()).week).toBe(7);
  });

  it("exports CSV to a signed-in official", async () => {
    const response = await exportCsv();
    expect(response.status).toBe(200);
    expect(await response.text()).toContain("Ravi");
  });
});
