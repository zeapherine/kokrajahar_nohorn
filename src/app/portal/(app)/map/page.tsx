import { Suspense } from "react";

import { PortalMap } from "@/components/maps/PortalMap";
import { PageHeader, SkeletonBlock } from "@/components/portal/ui";
import { requireOfficial } from "@/lib/auth/session";
import { listMapPoints } from "@/lib/portal/data";

export const metadata = { title: "Map" };

async function MapContent({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireOfficial();
  const [points, sp] = await Promise.all([listMapPoints(), searchParams]);
  const focus = Number(Array.isArray(sp.focus) ? sp.focus[0] : sp.focus);
  return (
    <PortalMap
      focusId={Number.isInteger(focus) && focus > 0 ? focus : null}
      points={points.map((p) => ({
        id: p.id,
        kind: p.kind,
        category: p.category,
        message: p.message.slice(0, 200),
        area: p.area,
        status: p.status,
        lat: p.lat!,
        lng: p.lng!,
        createdAt: p.createdAt.toISOString(),
      }))}
    />
  );
}

export default function MapPage({ searchParams }: PageProps<"/portal/map">) {
  return (
    <div className="flex flex-col lg:h-dvh">
      <PageHeader title="Map" description="Where people are asking for help. Spot hotspots for No Horn zones and signs." />
      <div className="flex-1 px-4 sm:px-8 pb-6 h-[calc(100dvh-14rem)] lg:h-auto">
        <Suspense fallback={<SkeletonBlock className="h-full min-h-[24rem]" />}>
          <MapContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
