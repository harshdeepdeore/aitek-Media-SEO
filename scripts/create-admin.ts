// Makes an existing Firebase account an administrator. It creates no accounts.
//   npm run admin:create                      (ADMIN_BOOTSTRAP_EMAIL from .env.local)
//   npm run admin:create -- --verify-email    also marks that address verified
import { adminAuth, adminDb } from "@/lib/firebase/admin";

const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim();
if (!email) throw new Error("Set ADMIN_BOOTSTRAP_EMAIL in .env.local");

const user = await adminAuth().getUserByEmail(email).catch((error) => {
  if (error.code === "auth/user-not-found") {
    throw new Error("No Firebase account has that address. Add it under Authentication > Users first.");
  }
  throw error;
});

if (!user.emailVerified) {
  if (!process.argv.includes("--verify-email")) {
    throw new Error("That address is not verified. If it is yours, run again with: -- --verify-email");
  }
  await adminAuth().updateUser(user.uid, { emailVerified: true });
}

const ref = adminDb().collection("admins").doc(user.uid);
const now = new Date();
const existing = await ref.get();
await ref.set({
  email: user.email,
  role: "admin",
  active: true,
  createdAt: existing.data()?.createdAt ?? now,
  updatedAt: now,
});
console.log("Administrator authorised. User ID:", user.uid);
