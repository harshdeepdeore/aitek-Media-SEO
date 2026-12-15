import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SESSION_TTL_SECONDS, createSessionToken, verifySessionToken } from "../lib/auth/session.ts";

const SECRET = "test-only-secret-number-one-0123456789";
const setSecret = (value) => (value === undefined ? delete process.env.ADMIN_SESSION_SECRET : (process.env.ADMIN_SESSION_SECRET = value));

test("a fresh session is accepted and ends exactly when it expires", async (t) => {
  setSecret(SECRET);
  let now = Date.UTC(2030, 0, 1);
  t.mock.method(Date, "now", () => now);
  const token = await createSessionToken();
  assert.equal(await verifySessionToken(token), true);
  now += (SESSION_TTL_SECONDS - 1) * 1000;
  assert.equal(await verifySessionToken(token), true);
  now += 1000;
  assert.equal(await verifySessionToken(token), false);
});

test("rotating the secret ends every session", async () => {
  setSecret(SECRET);
  const tokens = [await createSessionToken(), await createSessionToken()];
  setSecret("test-only-secret-number-two-0123456789");
  for (const token of tokens) assert.equal(await verifySessionToken(token), false);
});

test("no secret, or a short one, means no sessions at all", async () => {
  setSecret(SECRET);
  const token = await createSessionToken();
  for (const bad of [undefined, "", "too-short"]) {
    setSecret(bad);
    assert.equal(await createSessionToken(), null);
    assert.equal(await verifySessionToken(token), false);
  }
});

test("damaged, altered and hand-made cookies are refused", async () => {
  setSecret(SECRET);
  const token = await createSessionToken();
  const [version, payload, signature] = token.split(".");
  const later = Buffer.from(JSON.stringify({ sub: "admin", iat: 1, exp: 9999999999 })).toString("base64url");
  for (const bad of [undefined, "", "admin", "true", "a.b.c", `${version}.${payload}`, `${version}.${payload}.`,
    `v2.${payload}.${signature}`, `${version}.${later}.${signature}`, `${token}.x`, `${version}.${payload}.!!!`,
    `${version}.${payload}.${signature.slice(0, -4)}AAAA`]) {
    assert.equal(await verifySessionToken(bad), false, `accepted: ${bad}`);
  }
});

test("the admin header has a logout button that expires the cookie", () => {
  const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
  assert.match(read("app/admin/layout.tsx"), /<LogoutButton \/>/);
  assert.match(read("components/admin/LogoutButton.tsx"), /action=\{logoutAction\}/);
  assert.match(read("lib/actions/auth.ts"), /SESSION_COOKIE, "", \{ \.\.\.COOKIE_OPTIONS, maxAge: 0 \}/);
});
