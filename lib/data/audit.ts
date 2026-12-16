// Who changed what, and when. Never record contents or customer details.
import "server-only";
import { dataBackend } from "@/lib/config";
import { currentAdmin } from "@/lib/auth/guard";
import type { Admin } from "@/lib/auth/firebase-session";
import { adminDb } from "@/lib/firebase/admin";

export type Action = "create" | "update" | "delete" | "login" | "logout";

export async function logActivity(action: Action, collection: string, documentId: string, actor?: Admin) {
  try {
    if (dataBackend() !== "firestore") return;
    const admin = actor ?? (await currentAdmin());
    if (!admin) return;
    const now = new Date();
    await adminDb().collection("auditLogs").add({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action,
      collection,
      documentId,
      at: now,
      createdAt: now,
      updatedAt: now,
    });
  } catch (error) {
    // The change itself has already happened; do not report it as failed.
    console.error("Activity not logged:", (error as Error).message);
  }
}
