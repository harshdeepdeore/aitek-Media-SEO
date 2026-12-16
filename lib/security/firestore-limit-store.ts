// Rate limit counters in Firestore (rateLimits/{hashedKey}). An optional TTL policy on
// expiresAt removes old counters (see firestore.ttl.json); expired ones are ignored either way.
import "server-only";
import { createHash } from "node:crypto";
import { adminDb } from "@/lib/firebase/admin";
import type { LimitStore } from "@/lib/security/rate-limit";

const ref = (key: string) =>
  adminDb().collection("rateLimits").doc(createHash("sha256").update(key).digest("hex"));

export const firestoreLimitStore: LimitStore = {
  hit: (key, windowMs) =>
    adminDb().runTransaction(async (tx) => {
      const doc = ref(key);
      const data = (await tx.get(doc)).data();
      const now = Date.now();
      const live = data && data.expiresAt.toMillis() > now;
      const count = live ? data.count + 1 : 1;
      const resetAt = live ? data.expiresAt.toMillis() : now + windowMs;
      tx.set(doc, { count, windowStart: live ? data.windowStart : new Date(now), expiresAt: new Date(resetAt) });
      return { count, resetAt };
    }),
  undo: (key) =>
    adminDb().runTransaction(async (tx) => {
      const doc = ref(key);
      const data = (await tx.get(doc)).data();
      if (data && data.count > 0) tx.update(doc, { count: data.count - 1 });
    }),
  clear: async (key) => {
    await ref(key).delete();
  },
};
