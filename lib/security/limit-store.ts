import { dataBackend } from "@/lib/config";
import { lazyApi } from "@/lib/data/lazy";
import { firestoreLimitStore } from "@/lib/security/firestore-limit-store";
import type { LimitStore } from "@/lib/security/rate-limit";

// MongoDB is loaded only if it is selected, so the Firebase setup needs no MongoDB at all.
const mongoLimitStore = lazyApi<LimitStore>(async () => (await import("@/lib/security/mongo-limit-store")).mongoLimitStore);

export const limitStore = () => (dataBackend() === "firestore" ? firestoreLimitStore : mongoLimitStore);
