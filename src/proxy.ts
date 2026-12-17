import { NextResponse, type NextRequest } from "next/server";

// Optimistic check only: real authorization happens in requireOfficial() next to the data.
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isLogin = pathname === "/portal/login";
  const hasSession = request.cookies.has("khf_portal");

  if (!isLogin && !hasSession) {
    const url = new URL("/portal/login", request.url);
    if (pathname !== "/portal") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: ["/portal", "/portal/:path*"],
};
