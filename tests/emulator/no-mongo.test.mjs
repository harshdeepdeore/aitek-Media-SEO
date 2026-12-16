// With DATA_BACKEND=firestore the MongoDB code is never loaded and MONGODB_URI is not needed.
// lib/db.ts sets globalThis.mongoose when it is loaded, so its absence proves it was not.
import assert from "node:assert/strict";
import test from "node:test";

delete process.env.MONGODB_URI;

test("firestore backend: data and rate limits work without loading MongoDB", async () => {
  process.env.DATA_BACKEND = "firestore";
  const { data } = await import("@/lib/data");
  const { limitStore } = await import("@/lib/security/limit-store");

  assert.equal(typeof (await data().leads.count()), "number");
  assert.ok(Array.isArray((await data().blogs.page()).items));
  const key = `no-mongo-test:${Date.now()}`;
  assert.equal((await limitStore().hit(key, 60_000)).count, 1);
  await limitStore().clear(key);

  assert.equal(globalThis.mongoose, undefined, "mongoose was loaded on the Firebase path");
});
