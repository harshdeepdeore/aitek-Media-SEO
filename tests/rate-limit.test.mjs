import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CONTACT_LIMITS, LOGIN_LIMITS, allowEnquiry, consume, guardLogin } from "../lib/security/rate-limit.ts";
import { clientIp, clientKey } from "../lib/security/client-key.ts";

// Stand-in for the shared database, with a clock the tests can move.
function memoryStore() {
  const counters = new Map();
  const store = {
    now: Date.now(),
    counters,
    async hit(key, windowMs) {
      const live = counters.get(key)?.resetAt > store.now;
      const counter = live ? counters.get(key) : { count: 0, resetAt: store.now + windowMs };
      counter.count += 1;
      counters.set(key, counter);
      return { ...counter };
    },
    async undo(key) {
      const counter = counters.get(key);
      if (counter?.count > 0) counter.count -= 1;
    },
    async clear(key) {
      counters.delete(key);
    },
  };
  return store;
}
const brokenStore = { hit: async () => { throw new Error("down"); }, undo: async () => {}, clear: async () => {} };
const wrong = () => false;
const right = () => true;

test("a client is locked out after the allowed failures, even with the right password", async () => {
  const store = memoryStore();
  for (let i = 0; i < LOGIN_LIMITS.perClient.limit; i++) {
    assert.equal((await guardLogin(store, "a", wrong)).result, "invalid");
  }
  let checked = false;
  const outcome = await guardLogin(store, "a", () => (checked = true));
  assert.equal(outcome.result, "locked");
  assert.equal(checked, false, "the password must not be checked while locked");
  assert.ok(outcome.retryAfterSeconds > 0 && outcome.retryAfterSeconds <= 15 * 60);
});

test("the lockout ends, and refused attempts do not extend it", async () => {
  const store = memoryStore();
  for (let i = 0; i < 20; i++) await guardLogin(store, "a", wrong);
  store.now += LOGIN_LIMITS.perClient.windowMs + 1;
  assert.equal((await guardLogin(store, "a", right)).result, "ok");
});

test("parallel attempts cannot exceed the limit", async () => {
  const store = memoryStore();
  let checks = 0;
  await Promise.all(Array.from({ length: 100 }, () => guardLogin(store, "a", () => (checks++, false))));
  assert.equal(checks, LOGIN_LIMITS.perClient.limit);
});

test("a correct password resets that client and does not use up the shared allowance", async () => {
  const store = memoryStore();
  for (let i = 0; i < 4; i++) await guardLogin(store, "a", wrong);
  assert.equal((await guardLogin(store, "a", right)).result, "ok");
  assert.equal(store.counters.has("login:client:a"), false);
  assert.equal(store.counters.get("login:everyone").count, 4);
});

test("attempts spread across many addresses hit the shared limit", async () => {
  const store = memoryStore();
  let checks = 0;
  for (let i = 0; i < 200; i++) await guardLogin(store, `client-${i}`, () => (checks++, false));
  assert.equal(checks, LOGIN_LIMITS.everyone.limit);
});

test("one blocked client cannot use up the shared allowance", async () => {
  const store = memoryStore();
  for (let i = 0; i < 500; i++) await guardLogin(store, "noisy", wrong);
  assert.equal(store.counters.get("login:everyone").count, LOGIN_LIMITS.perClient.limit);
  assert.equal((await guardLogin(store, "owner", right)).result, "ok");
});

test("sign-in is refused when the counters are unavailable", async () => {
  let checked = false;
  assert.equal((await guardLogin(brokenStore, "a", () => (checked = true))).result, "unavailable");
  assert.equal(checked, false);
});

test("enquiries are limited per client and overall, and accepted if the counters are down", async () => {
  const store = memoryStore();
  const results = [];
  for (let i = 0; i < CONTACT_LIMITS.perClient.limit + 1; i++) results.push((await allowEnquiry(store, "a")).allowed);
  assert.deepEqual(results, [true, true, true, true, true, false]);
  let allowed = 0;
  for (let i = 0; i < 100; i++) if ((await allowEnquiry(store, `c${i}`)).allowed) allowed++;
  assert.equal(allowed, CONTACT_LIMITS.everyone.limit - CONTACT_LIMITS.perClient.limit);
  assert.equal((await allowEnquiry(brokenStore, "a")).allowed, true);
});

test("retry time is never zero or negative", async () => {
  const store = { hit: async () => ({ count: 9, resetAt: 0 }) };
  assert.deepEqual(await consume(store, [{ key: "k", limit: 1, windowMs: 1 }]), { allowed: false, retryAfterSeconds: 1 });
});

test("the caller is identified by address, stored only as a keyed hash", () => {
  const headers = (map) => ({ get: (name) => map[name] ?? null });
  assert.equal(clientIp(headers({ "x-real-ip": "203.0.113.7", "x-forwarded-for": "198.51.100.1" })), "203.0.113.7");
  assert.equal(clientIp(headers({ "x-forwarded-for": "198.51.100.1, 10.0.0.1" })), "198.51.100.1");
  assert.equal(clientIp(headers({})), "unknown");
  const key = clientKey(headers({ "x-real-ip": "203.0.113.7" }));
  assert.match(key, /^[0-9a-f]{32}$/);
  assert.notEqual(key, clientKey(headers({ "x-real-ip": "203.0.113.8" })));
});

test("login and contact use the shared database, not memory", () => {
  const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
  assert.match(read("lib/actions/auth.ts"), /guardLogin\(mongoLimitStore,/);
  assert.match(read("app/api/contact/route.ts"), /allowEnquiry\(mongoLimitStore,/);
  assert.match(read("lib/security/mongo-limit-store.ts"), /findOneAndUpdate[\s\S]*upsert: true/);
});
