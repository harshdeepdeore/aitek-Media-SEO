// Runs against the Firebase emulators: npm run test:emulator
import assert from "node:assert/strict";
import test from "node:test";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { createFirebaseSession, readFirebaseSession, revokeFirebaseSession } from "@/lib/auth/firebase-session";

const AUTH = `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1`;
const PASSWORD = "emulator-only-password";

async function call(path, body) {
  const response = await fetch(`${AUTH}/${path}?key=fake`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, returnSecureToken: true }),
  });
  const json = await response.json();
  assert.ok(response.ok, JSON.stringify(json));
  return json;
}
const idTokenFor = async (email) => (await call("accounts:signInWithPassword", { email, password: PASSWORD })).idToken;

async function user(name, { verified = true, admin } = {}) {
  const email = `${name}-${Date.now()}@example.test`;
  const { uid } = await adminAuth().createUser({ email, password: PASSWORD, emailVerified: verified });
  if (admin !== undefined) await adminDb().doc(`admins/${uid}`).set({ email, role: "admin", active: admin });
  return { uid, email };
}

test("an active, verified admin gets an 8-hour session", async () => {
  const { uid, email } = await user("admin", { admin: true });
  const session = await createFirebaseSession(await idTokenFor(email));
  assert.equal(session.ok, true);
  const claims = JSON.parse(Buffer.from(session.cookie.split(".")[1], "base64url"));
  assert.equal(claims.exp - claims.iat, 8 * 60 * 60);
  assert.equal((await readFirebaseSession(session.cookie)).uid, uid);
});

test("accounts without an active admin record are refused", async () => {
  for (const options of [{}, { admin: false }, { admin: true, verified: false }]) {
    const { email } = await user("other", options);
    const session = await createFirebaseSession(await idTokenFor(email));
    assert.equal(session.status, 403, JSON.stringify(options));
  }
});

test("a Google sign-in alone does not grant access", async () => {
  const profile = { sub: `g${Date.now()}`, email: `google-${Date.now()}@example.test`, email_verified: true };
  const { idToken } = await call("accounts:signInWithIdp", {
    requestUri: "http://localhost",
    postBody: `id_token=${encodeURIComponent(JSON.stringify(profile))}&providerId=google.com`,
  });
  assert.equal((await createFirebaseSession(idToken)).status, 403);
});

test("a sign-in older than five minutes is refused", async () => {
  const { email } = await user("stale", { admin: true });
  const [header, payload, signature] = (await idTokenFor(email)).split(".");
  const claims = JSON.parse(Buffer.from(payload, "base64url"));
  claims.auth_time -= 6 * 60;
  const old = [header, Buffer.from(JSON.stringify(claims)).toString("base64url"), signature].join(".");
  assert.equal((await createFirebaseSession(old)).status, 401);
});

test("rubbish tokens and cookies are refused", async () => {
  assert.equal((await createFirebaseSession("nonsense")).status, 401);
  assert.equal(await readFirebaseSession("nonsense"), "anonymous");
  assert.equal(await readFirebaseSession(undefined), "anonymous");
});

test("deactivating an admin removes access immediately", async () => {
  const { uid, email } = await user("removed", { admin: true });
  const session = await createFirebaseSession(await idTokenFor(email));
  await adminDb().doc(`admins/${uid}`).update({ active: false });
  assert.equal(await readFirebaseSession(session.cookie), "forbidden");
});

test("logout revokes the session, including a copy of the cookie", async () => {
  const { email } = await user("logout", { admin: true });
  const session = await createFirebaseSession(await idTokenFor(email));
  // Revocation is recorded to the second.
  await new Promise((resolve) => setTimeout(resolve, 1100));
  assert.ok(await revokeFirebaseSession(session.cookie));
  assert.equal(await readFirebaseSession(session.cookie), "anonymous");
});

test("Firestore rules refuse the browser, signed in or not", async () => {
  const { email } = await user("rules", { admin: true });
  const url = `http://${process.env.FIRESTORE_EMULATOR_HOST}/v1/projects/demo-aitek/databases/(default)/documents/admins/x`;
  for (const headers of [{}, { Authorization: `Bearer ${await idTokenFor(email)}` }]) {
    assert.equal((await fetch(url, { headers })).status, 403);
    assert.equal((await fetch(url, { method: "PATCH", headers, body: "{}" })).status, 403);
  }
});
