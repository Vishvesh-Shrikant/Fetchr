import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback-dev-secret-do-not-use-in-prod"
);

async function getPayload(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("fetchr_token")?.value;

  // ── Admin routes ────────────────────────────────────────────────────────
  if (pathname.startsWith("/superadmin") || pathname.startsWith("/admin")) {
    if (!token) {
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }
    const payload = await getPayload(token);
    if (!payload || (payload as { role?: string }).role !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    // Canonicalize /admin to /superadmin
    if (pathname.startsWith("/admin")) {
      return NextResponse.redirect(new URL("/superadmin", request.url));
    }
    return NextResponse.next();
  }

  // ── Dashboard routes ─────────────────────────────────────────────────────
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/pets") || pathname.startsWith("/link-qr") || pathname.startsWith("/organisation")) {
    const fullTarget = pathname + (request.nextUrl.search || "");
    if (!token) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("callbackUrl", fullTarget);
      return NextResponse.redirect(loginUrl);
    }
    const payload = await getPayload(token);
    if (!payload) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("callbackUrl", fullTarget);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // ── Auth routes: redirect logged-in users away ────────────────────────────
  if (pathname.startsWith("/auth")) {
    if (token) {
      const payload = await getPayload(token);
      if (payload) {
        const role = (payload as { role?: string }).role;
        return NextResponse.redirect(
          new URL(role === "SUPER_ADMIN" ? "/superadmin" : "/dashboard", request.url)
        );
      }
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/superadmin/:path*",
    "/admin/:path*",
    "/dashboard/:path*",
    "/pets/:path*",
    "/link-qr/:path*",
    "/organisation/:path*",
    "/auth/:path*",
  ],
};
