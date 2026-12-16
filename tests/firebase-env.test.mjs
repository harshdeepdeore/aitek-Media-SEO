import assert from "node:assert/strict";
import test from "node:test";
import { normalizePrivateKey, readAdminConfig } from "../lib/firebase/env.ts";

// Not a real key: only the shape is checked.
const KEY = "-----BEGIN PRIVATE KEY-----\\nabc\\n-----END PRIVATE KEY-----\\n";
const real = { FIREBASE_PROJECT_ID: "p", FIREBASE_CLIENT_EMAIL: "a@p.example", FIREBASE_PRIVATE_KEY: KEY };

test("private key: quotes and \\n sequences are converted", () => {
  const key = normalizePrivateKey(`"${KEY}"`);
  assert.ok(key.startsWith("-----BEGIN PRIVATE KEY-----\nabc"));
  assert.ok(!key.includes("\\n"));
});

test("complete settings are accepted", () => {
  assert.equal(readAdminConfig(real).credential.clientEmail, "a@p.example");
});

test("missing settings are named, values are not shown", () => {
  assert.throws(() => readAdminConfig({}), /FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY/);
  assert.throws(
    () => readAdminConfig({ ...real, FIREBASE_PRIVATE_KEY: "secret-value" }),
    (error) => /expected format/.test(error.message) && !error.message.includes("secret-value")
  );
});

test("browser and server must name the same project", () => {
  assert.throws(() => readAdminConfig({ ...real, NEXT_PUBLIC_FIREBASE_PROJECT_ID: "other" }), /different projects/);
});

test("emulators are refused for a real project id", () => {
  for (const host of ["FIREBASE_AUTH_EMULATOR_HOST", "FIRESTORE_EMULATOR_HOST"]) {
    assert.throws(() => readAdminConfig({ ...real, [host]: "127.0.0.1:1" }), /demo-/);
  }
  assert.equal(readAdminConfig({ FIREBASE_PROJECT_ID: "demo-x", FIRESTORE_EMULATOR_HOST: "h:1" }).emulator, true);
});
