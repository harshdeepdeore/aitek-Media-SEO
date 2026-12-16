// Firebase admin sessions. Signing in with Firebase proves who someone is; only an active
// admins/{uid} document makes them an administrator.
import "server-only";
import { adminAuth, adminDb } from "@/lib/firebase/admin";

export const FIREBASE_SESSION_SECONDS = 60 * 60 * 8;
const RECENT_SIGN_IN_SECONDS = 5 * 60;

export interface Admin {
  uid: string;
  email: string;
}

export type SessionResult =
  | { ok: true; admin: Admin; cookie: string }
  | { ok: false; status: 401 | 403; error: string };

export async function isActiveAdmin(uid: string): Promise<boolean> {
  const snapshot = await adminDb().collection("admins").doc(uid).get();
  const data = snapshot.data();
  return data?.active === true && data.role === "admin";
}

export async function createFirebaseSession(idToken: string): Promise<SessionResult> {
  let token;
  try {
    token = await adminAuth().verifyIdToken(idToken, true);
  } catch {
    return { ok: false, status: 401, error: "Sign-in could not be verified. Please try again." };
  }
  if (Date.now() / 1000 - token.auth_time > RECENT_SIGN_IN_SECONDS) {
    return { ok: false, status: 401, error: "Please sign in again." };
  }
  // One message for both, so the response does not say which accounts are administrators.
  if (!token.email_verified || !token.email || !(await isActiveAdmin(token.uid))) {
    return { ok: false, status: 403, error: "This account is not authorised for the admin panel." };
  }
  const cookie = await adminAuth().createSessionCookie(idToken, { expiresIn: FIREBASE_SESSION_SECONDS * 1000 });
  return { ok: true, admin: { uid: token.uid, email: token.email }, cookie };
}

// "anonymous": no usable session. "forbidden": signed in, but not (or no longer) an admin.
export async function readFirebaseSession(cookie: string | undefined): Promise<Admin | "anonymous" | "forbidden"> {
  if (!cookie) return "anonymous";
  let token;
  try {
    token = await adminAuth().verifySessionCookie(cookie, true);
  } catch {
    return "anonymous";
  }
  if (!token.email_verified || !(await isActiveAdmin(token.uid))) return "forbidden";
  return { uid: token.uid, email: token.email ?? "" };
}

// Ends every session of the signed-in user, including copies of the cookie.
export async function revokeFirebaseSession(cookie: string | undefined): Promise<Admin | null> {
  if (!cookie) return null;
  try {
    const token = await adminAuth().verifySessionCookie(cookie);
    await adminAuth().revokeRefreshTokens(token.uid);
    return { uid: token.uid, email: token.email ?? "" };
  } catch (error) {
    console.error("Session could not be revoked:", (error as { code?: string }).code);
    return null;
  }
}
