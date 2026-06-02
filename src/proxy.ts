import { NextRequest, NextResponse } from "next/server";

const PUBLIC_PATHS = ["/login", "/api/auth", "/api/tracking"];

function hasValidSessionCookie(request: NextRequest): boolean {
  const token = request.cookies.get("hub_session")?.value;
  if (!token) return false;
  // Just check it decodes to a parseable structure — full verification happens in route handlers
  try {
    const decoded = JSON.parse(Buffer.from(token, "base64url").toString("utf8")) as {
      payload: string;
    };
    const [, expiryStr] = decoded.payload.split("|");
    return Date.now() < Number(expiryStr);
  } catch {
    return false;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const needsAuth =
    pathname === "/" ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/builder") ||
    pathname.startsWith("/api/");

  if (!needsAuth) return NextResponse.next();

  const authed = hasValidSessionCookie(request);

  if (!authed) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|uploads/).*)"],
};
