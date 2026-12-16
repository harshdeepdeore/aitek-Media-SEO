import "server-only";
import { dataBackend } from "@/lib/config";
import { firestoreStore } from "@/lib/data/firestore";
import { mongoStore } from "@/lib/data/mongo";
import type { DataStore } from "@/lib/data/types";

export { DuplicateError, ValidationError } from "@/lib/data/records";

export const data = (): DataStore => (dataBackend() === "firestore" ? firestoreStore : mongoStore);
