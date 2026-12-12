"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, timingSafeEqual } from "node:crypto";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, createSessionToken } from "@/lib/auth/session";

// Constant-time comparison; hashing first gives both sides the same length.
function matches(input: unknown, expected: string) {
  if (typeof input !== "string") return false;
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(input), digest(expected));
}

export async function loginAction(formData: FormData) {
  const username = formData.get("username");
  const password = formData.get("password");
  const adminUser = process.env.ADMIN_USER;
  const adminPass = process.env.ADMIN_PASS;

  // Check against env variables
  if (
    adminUser &&
    adminPass &&
    matches(username, adminUser) &&
    matches(password, adminPass)
  ) {
    const token = await createSessionToken();
    if (!token) {
      console.error("ADMIN_SESSION_SECRET is missing or shorter than 32 characters.");
      return { error: "Admin login is not configured" };
    }

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: SESSION_TTL_SECONDS,
      path: "/",
    });
    
    redirect("/admin");
  }

  return { error: "Invalid credentials" };
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/admin/login");
}