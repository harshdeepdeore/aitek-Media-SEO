// One answer to "who is this cookie?", for whichever sign-in system is selected.
import { authProvider } from "@/lib/config";
import { readFirebaseSession, type Admin } from "@/lib/auth/firebase-session";
import { verifySessionToken } from "@/lib/auth/session";

export async function checkSession(cookie: string | undefined): Promise<Admin | "anonymous" | "forbidden"> {
  if (authProvider() === "firebase") return readFirebaseSession(cookie);
  return (await verifySessionToken(cookie)) ? { uid: "password-admin", email: "" } : "anonymous";
}
