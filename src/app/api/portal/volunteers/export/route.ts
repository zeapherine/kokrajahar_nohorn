import { getCurrentOfficial } from "@/lib/auth/session";
import { listAllVolunteers } from "@/lib/portal/data";
import {
  ageLabel,
  availabilityLabel,
  languageLabel,
  roleLabel,
  VOLUNTEER_STATUS_META,
} from "@/lib/volunteers";

function csvCell(value: string | number) {
  let text = String(value);
  // Stop spreadsheet apps from treating user input as a formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

// Volunteer contact list for coordinators: signed-in officials only (it holds phone numbers).
export async function GET() {
  if (!(await getCurrentOfficial())) return new Response("Unauthorized", { status: 401 });

  const rows = await listAllVolunteers();
  const header = ["#", "Name", "Phone", "Email", "Age", "Locality", "Roles", "Availability", "Languages", "Organisation", "Note", "Guardian consent", "Status", "Registered"];
  const lines = [
    header.join(","),
    ...rows.map((v) =>
      [
        v.id,
        v.name,
        v.phone,
        v.email,
        ageLabel(v.ageGroup),
        v.area,
        v.roles.map(roleLabel).join("; "),
        v.availability.map(availabilityLabel).join("; "),
        v.languages.map(languageLabel).join("; "),
        v.organisation,
        v.message,
        v.ageGroup === "under_18" ? (v.guardianConsent ? "Yes" : "No") : "",
        VOLUNTEER_STATUS_META[v.status].label,
        v.createdAt.toISOString(),
      ]
        .map(csvCell)
        .join(",")
    ),
  ];

  return new Response(lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="horn-free-volunteers.csv"',
      "Cache-Control": "no-store",
    },
  });
}
