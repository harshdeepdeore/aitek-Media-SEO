// Exchanges a fresh Firebase ID token for an eight-hour, HTTP-only session cookie.
import { NextResponse } from "next/server";
import { authProvider } from "@/lib/config";
import { createFirebaseSession, FIREBASE_SESSION_SECONDS } from "@/lib/auth/firebase-session";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { logActivity } from "@/lib/data/audit";
import { clientKey } from "@/lib/security/client-key";
import { limitStore } from "@/lib/security/limit-store";
import { consume, LOGIN_LIMITS } from "@/lib/security/rate-limit";
import { isSameOrigin } from "@/lib/security/same-origin";

const fail = (status: number, error: string, headers?: HeadersInit) =>
  NextResponse.json({ error }, { status, headers });

export async function POST(request: Request) {
  if (authProvider() !== "firebase") return fail(404, "Not found");
  if (!isSameOrigin(request.headers)) return fail(403, "Forbidden");

  const body = await request.json().catch(() => null);
  const idToken = body?.idToken;
  if (typeof idToken !== "string" || !idToken || idToken.length > 8000) return fail(400, "Invalid request");

  try {
    // Only this address is limited here. A shared counter would let anyone lock every
    // administrator out, and Firebase itself throttles password guessing.
    const store = limitStore();
    const key = `session:client:${clientKey(request.headers)}`;
    const limit = await consume(store, [{ key, ...LOGIN_LIMITS.perClient }]);
    if (!limit.allowed) {
      return fail(429, "Too many attempts. Please try again later.", {
        "Retry-After": String(limit.retryAfterSeconds),
      });
    }

    const session = await createFirebaseSession(idToken);
    if (!session.ok) return fail(session.status, session.error);
    await store.clear(key);
    await logActivity("login", "admins", session.admin.uid, session.admin);

    const response = NextResponse.json({ success: true });
    response.cookies.set(SESSION_COOKIE, session.cookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: FIREBASE_SESSION_SECONDS,
    });
    return response;
  } catch (error) {
    console.error("Session sign-in failed:", (error as Error).message);
    return fail(503, "Sign-in is temporarily unavailable. Please try again shortly.");
  }
}
