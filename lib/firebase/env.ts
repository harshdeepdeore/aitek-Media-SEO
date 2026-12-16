// Validation of the Firebase settings. Error messages name variables, never their values.

type Env = Record<string, string | undefined>;

export interface AdminConfig {
  projectId: string;
  emulator: boolean;
  credential?: { clientEmail: string; privateKey: string };
}

// Accepts the key as copied from the service account file: one line with \n sequences,
// with or without surrounding quotes, or with real line breaks.
export function normalizePrivateKey(value: string): string {
  return value.trim().replace(/^"([\s\S]*)"$/, "$1").replace(/\\n/g, "\n");
}

export function readAdminConfig(env: Env = process.env): AdminConfig {
  const projectId = env.FIREBASE_PROJECT_ID?.trim();
  const emulator = Boolean(env.FIRESTORE_EMULATOR_HOST || env.FIREBASE_AUTH_EMULATOR_HOST);

  if (emulator) {
    // With the Auth emulator the Admin SDK accepts unsigned tokens, so it must never be
    // combined with a real project. "demo-" projects cannot reach real data.
    if (!projectId?.startsWith("demo-")) {
      throw new Error("Firebase emulator hosts are only allowed with a FIREBASE_PROJECT_ID starting with demo-");
    }
    return { projectId, emulator };
  }

  const clientEmail = env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = env.FIREBASE_PRIVATE_KEY ? normalizePrivateKey(env.FIREBASE_PRIVATE_KEY) : "";

  const missing = [
    !projectId && "FIREBASE_PROJECT_ID",
    !clientEmail && "FIREBASE_CLIENT_EMAIL",
    !privateKey && "FIREBASE_PRIVATE_KEY",
  ].filter(Boolean);
  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(`Missing Firebase settings: ${missing.join(", ")}`);
  }
  if (!privateKey.startsWith("-----BEGIN PRIVATE KEY-----")) {
    throw new Error("FIREBASE_PRIVATE_KEY is not in the expected format");
  }
  if (env.NEXT_PUBLIC_FIREBASE_PROJECT_ID && env.NEXT_PUBLIC_FIREBASE_PROJECT_ID !== projectId) {
    throw new Error("FIREBASE_PROJECT_ID and NEXT_PUBLIC_FIREBASE_PROJECT_ID name different projects");
  }
  return { projectId, emulator, credential: { clientEmail, privateKey } };
}
