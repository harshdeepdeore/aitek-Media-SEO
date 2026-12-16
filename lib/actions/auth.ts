"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, timingSafeEqual } from "node:crypto";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, createSessionToken } from "@/lib/auth/session";
import { revokeFirebaseSession } from "@/lib/auth/firebase-session";
import { authProvider } from "@/lib/config";
import { logActivity } from "@/lib/data/audit";
import { clientKey } from "@/lib/security/client-key";
import { limitStore } from "@/lib/security/limit-store";
import { guardLogin } from "@/lib/security/rate-limit";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
} as const;

// Constant-time comparison; hashing first gives both sides the same length.
function matches(input: unknown, expected: string) {
  if (typeof input !== "string") return false;
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(input), digest(expected));
}

export async function loginAction(formData: FormData) {
  // The username and password are switched off once Firebase sign-in is selected.
  if (authProvider() !== "password") return { error: "Invalid credentials" };

  const username = formData.get("username");
  const password = formData.get("password");
  const adminUser = process.env.ADMIN_USER;
  const adminPass = process.env.ADMIN_PASS;

  if (!adminUser || !adminPass) return { error: "Invalid credentials" };

  // Check against env variables, within the failed-attempt limits. Both values are always
  // compared and share one message, so neither is revealed as the wrong one.
  const outcome = await guardLogin(limitStore(), clientKey(await headers()), () => {
    const userMatches = matches(username, adminUser);
    const passwordMatches = matches(password, adminPass);
    return userMatches && passwordMatches;
  });

  if (outcome.result === "locked") {
    const minutes = Math.ceil(outcome.retryAfterSeconds / 60);
    return { error: `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.` };
  }
  if (outcome.result === "unavailable") {
    return { error: "Sign-in is temporarily unavailable. Please try again shortly." };
  }
  if (outcome.result === "invalid") return { error: "Invalid credentials" };

  const token = await createSessionToken();
  if (!token) {
    console.error("ADMIN_SESSION_SECRET is missing or shorter than 32 characters.");
    return { error: "Admin login is not configured" };
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, { ...COOKIE_OPTIONS, maxAge: SESSION_TTL_SECONDS });

  redirect("/admin");
}

// Removes the cookie from this browser. With Firebase sign-in it also revokes the user's
// sessions. With the password system a copied token stays valid until it expires; rotating
// ADMIN_SESSION_SECRET ends every session at once.
export async function logoutAction() {
  const cookieStore = await cookies();
  if (authProvider() === "firebase") {
    const admin = await revokeFirebaseSession(cookieStore.get(SESSION_COOKIE)?.value);
    if (admin) await logActivity("logout", "admins", admin.uid, admin);
  }
  cookieStore.set(SESSION_COOKIE, "", { ...COOKIE_OPTIONS, maxAge: 0 });
  redirect("/admin/login");
}