import type { VolunteerStatus } from "@/db/schema";
import { VOLUNTEER_STATUS_META } from "@/lib/volunteers";

export function VolunteerStatusPill({ status }: { status: VolunteerStatus }) {
  const meta = VOLUNTEER_STATUS_META[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${meta.pill}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
