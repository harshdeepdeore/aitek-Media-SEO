import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { checkSession } from "@/lib/auth/check";
import { SESSION_COOKIE } from "@/lib/auth/session";

// First line of defence. Route handlers and server actions check the session again themselves.
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow access to the login page (to avoid infinite redirects)
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const session = await checkSession(request.cookies.get(SESSION_COOKIE)?.value);

  if (typeof session !== "string") {
    return NextResponse.next();
  }

  // APIs get a status code; pages get sent to the login screen
  if (pathname.startsWith("/api/")) {
    return session === "forbidden"
      ? NextResponse.json({ error: "Forbidden" }, { status: 403 })
      : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.redirect(new URL("/admin/login", request.url));
}

export const config = {
  // Node.js runtime: the Firebase Admin SDK does not run on the Edge runtime.
  runtime: "nodejs",
  matcher: ["/admin/:path*", "/api/admin/:path*", "/api/blogs/:path*"],
};
