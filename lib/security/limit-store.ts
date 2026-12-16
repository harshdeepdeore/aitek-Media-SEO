import { dataBackend } from "@/lib/config";
import { firestoreLimitStore } from "@/lib/security/firestore-limit-store";
import { mongoLimitStore } from "@/lib/security/mongo-limit-store";

export const limitStore = () => (dataBackend() === "firestore" ? firestoreLimitStore : mongoLimitStore);
