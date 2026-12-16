// Server-side session checks for route handlers, server actions and server components.

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { checkSession } from "@/lib/auth/check";
import type { Admin } from "@/lib/auth/firebase-session";
import { SESSION_COOKIE } from "@/lib/auth/session";

async function currentSession() {
  const cookieStore = await cookies();
  return checkSession(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function currentAdmin(): Promise<Admin | null> {
  const session = await currentSession();
  return typeof session === "string" ? null : session;
}

export async function isAdmin(): Promise<boolean> {
  return (await currentAdmin()) !== null;
}

// Returns the response to send back, or null when the caller is a signed-in admin.
export async function requireAdminApi(): Promise<NextResponse | null> {
  const session = await currentSession();
  if (session === "anonymous") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session === "forbidden") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return null;
}
