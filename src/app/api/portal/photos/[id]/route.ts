import { get } from "@vercel/blob";

import { getCurrentOfficial } from "@/lib/auth/session";
import { getPhotoPath } from "@/lib/portal/data";

// Request photos live in a private Blob store; only signed-in officials can see them.
export async function GET(_request: Request, ctx: RouteContext<"/api/portal/photos/[id]">) {
  if (!(await getCurrentOfficial())) return new Response("Unauthorized", { status: 401 });

  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) return new Response("Not found", { status: 404 });

  const pathname = await getPhotoPath(id);
  if (!pathname) return new Response("Not found", { status: 404 });

  try {
    const result = await get(pathname, { access: "private" });
    if (!result || result.statusCode !== 200) return new Response("Not found", { status: 404 });
    return new Response(result.stream, {
      headers: {
        "Content-Type": result.blob.contentType,
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Failed to read photo", error);
    return new Response("Could not load photo", { status: 502 });
  }
}
