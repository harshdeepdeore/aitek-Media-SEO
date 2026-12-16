// Firebase Admin SDK. Server only: the build fails if browser code imports this file.
import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { readAdminConfig } from "@/lib/firebase/env";

const APP_NAME = "aitek-admin";

// Kept on globalThis so hot reloading does not configure Firestore twice.
const cache = globalThis as unknown as { aitekFirestore?: Firestore };

function adminApp(): App {
  const existing = getApps().find((app) => app.name === APP_NAME);
  if (existing) return existing;

  const { projectId, credential } = readAdminConfig();
  return initializeApp(
    credential ? { projectId, credential: cert({ projectId, ...credential }) } : { projectId },
    APP_NAME
  );
}

export function adminAuth(): Auth {
  return getAuth(adminApp());
}

export function adminDb(): Firestore {
  if (!cache.aitekFirestore) {
    const db = getFirestore(adminApp());
    db.settings({ ignoreUndefinedProperties: true });
    cache.aitekFirestore = db;
  }
  return cache.aitekFirestore;
}
