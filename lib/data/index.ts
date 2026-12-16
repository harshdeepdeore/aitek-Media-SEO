import "server-only";
import { dataBackend } from "@/lib/config";
import { firestoreStore } from "@/lib/data/firestore";
import { lazyApi } from "@/lib/data/lazy";
import type { DataStore } from "@/lib/data/types";

export { DuplicateError, ValidationError } from "@/lib/data/records";

// MongoDB is loaded only if it is selected, so the Firebase setup needs no MongoDB at all.
const mongoStore = lazyApi<DataStore>(async () => (await import("@/lib/data/mongo")).mongoStore);

export const data = (): DataStore => (dataBackend() === "firestore" ? firestoreStore : mongoStore);
