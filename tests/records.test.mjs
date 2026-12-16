import assert from "node:assert/strict";
import test from "node:test";
import { clean, ValidationError } from "../lib/data/records.ts";

const lead = { name: "A", email: "a@example.com", message: "Hi" };

test("unknown fields are dropped and defaults applied", () => {
  const result = clean("leads", { ...lead, isAdmin: true, _id: "x" });
  assert.deepEqual(Object.keys(result).sort(), ["email", "emailStatus", "message", "name", "source", "status", "subject"]);
  assert.equal(result.status, "new");
});

test("limits and allowed values are enforced", () => {
  assert.throws(() => clean("leads", { ...lead, name: "a".repeat(121) }), ValidationError);
  assert.throws(() => clean("leads", { ...lead, status: "other" }), ValidationError);
  assert.throws(() => clean("leads", { ...lead, message: { $gt: "" } }), ValidationError);
  assert.throws(() => clean("blogs", { title: "t", content: "x".repeat(900_001) }), /too large/);
});

test("updates only touch the fields sent", () => {
  assert.deepEqual(clean("leads", { status: "closed" }, { partial: true }), { status: "closed" });
});

test("nested lists keep only known keys", () => {
  const study = { title: "t", clientName: "c", excerpt: "e", challenge: "c", content: "c", coverImage: "i" };
  const result = clean("caseStudies", { ...study, results: [{ label: "L", value: "V", extra: 1 }] });
  assert.deepEqual(result.results, [{ label: "L", value: "V" }]);
  assert.throws(() => clean("caseStudies", { ...study, testimonials: [{ quote: "q" }] }), /authorName/);
});
