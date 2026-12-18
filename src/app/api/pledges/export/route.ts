import { timingSafeEqual } from "node:crypto";

import { asc } from "drizzle-orm";

import { getDb, schema } from "@/db";
import { getCurrentOfficial } from "@/lib/auth/session";

function isAuthorized(request: Request) {
  const expected = process.env.PLEDGE_EXPORT_TOKEN;
  if (!expected) return false;

  const header = request.headers.get("authorization") ?? "";
  const provided =
    (header.startsWith("Bearer ") ? header.slice(7) : "") ||
    new URL(request.url).searchParams.get("token") ||
    "";

  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function csvCell(value: string | number) {
  let text = String(value);
  // Stop spreadsheet apps from treating user input as a formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export async function GET(request: Request) {
  // Either the export token (for scripts) or a signed-in portal official.
  if (!isAuthorized(request) && !(await getCurrentOfficial())) {
    return new Response("Unauthorized", { status: 401 });
  }

  const rows = await getDb()
    .select()
    .from(schema.pledges)
    .orderBy(asc(schema.pledges.id));

  const lines = [
    ["Quiet Driver #", "Name", "Drive For", "Timestamp"].join(","),
    ...rows.map((row) =>
      [row.id, row.name, row.driveFor, row.createdAt.toISOString()].map(csvCell).join(",")
    ),
  ];

  return new Response(lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="horn-free-supporters.csv"',
      "Cache-Control": "no-store",
    },
  });
}
