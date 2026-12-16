// Runs against the Firestore emulator: npm run test:emulator
// The records below are test data inside the emulator only.
import assert from "node:assert/strict";
import test, { before } from "node:test";
import { firestoreStore as store } from "@/lib/data/firestore";
import { DuplicateError, ValidationError } from "@/lib/data/records";
import { adminDb } from "@/lib/firebase/admin";
import { migrate } from "@/lib/migration/migrate";
import { firestoreLimitStore } from "@/lib/security/firestore-limit-store";

before(async () => {
  await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/demo-aitek/databases/(default)/documents`, {
    method: "DELETE",
  });
});

const lead = (n) => ({ name: `Test ${n}`, email: "t@example.test", message: "Hello" });
const study = (slug, status) => ({
  slug, status, title: slug, clientName: "Test", excerpt: "e", challenge: "c", content: "c", coverImage: "https://example.test/a.png",
});

test("leads: create, paginate, update, count, delete", async () => {
  for (let i = 0; i < 30; i++) await store.leads.create(lead(i));
  const first = await store.leads.page();
  assert.equal(first.items.length, 25);
  const second = await store.leads.page(first.nextCursor);
  assert.equal(second.items.length, 5);
  assert.equal(second.nextCursor, null);
  assert.equal(new Set([...first.items, ...second.items].map((l) => l._id)).size, 30);
  assert.match(first.items[0].createdAt, /^\d{4}-\d\d-\d\dT/);

  const id = first.items[0]._id;
  assert.equal((await store.leads.setStatus(id, "closed")).status, "closed");
  await assert.rejects(store.leads.setStatus(id, "bogus"), ValidationError);
  assert.equal(await store.leads.setStatus("missing", "closed"), null);
  assert.deepEqual(await store.leads.countByStatus(), [{ label: "new", value: 29 }, { label: "closed", value: 1 }]);
  assert.equal((await store.leads.recent(5)).length, 5);
  assert.equal(await store.leads.delete(id), true);
  assert.equal(await store.leads.count(), 29);
  assert.equal(await store.leads.delete("a/b/c"), false);
});

test("blogs: slug is unique and does not change", async () => {
  const blog = await store.blogs.create({ slug: "hello", title: "Hello", content: "<p>x</p>", createdAt: new Date("2025-01-02") });
  assert.equal(blog._id, "hello");
  assert.equal(blog.createdAt, "2025-01-02T00:00:00.000Z");
  await assert.rejects(store.blogs.create({ slug: "hello", title: "Again", content: "x" }), DuplicateError);
  const updated = await store.blogs.update("hello", { title: "New title", slug: "changed" });
  assert.equal(updated.slug, "hello");
  assert.equal(updated.content, "<p>x</p>");
  assert.equal((await store.blogs.page()).items.length, 1);
  assert.equal(await store.blogs.delete("hello"), true);
  assert.equal(await store.blogs.getBySlug("hello"), null);
});

test("case studies: drafts stay private and the publish date is kept", async () => {
  await store.caseStudies.create(study("draft", "draft"));
  await store.caseStudies.create(study("live", "published"));
  assert.equal(await store.caseStudies.getPublished("draft"), null);
  for (const order of ["newest", "featured"]) {
    assert.deepEqual((await store.caseStudies.listPublished(order)).map((s) => s._id), ["live"]);
  }
  const before = (await store.caseStudies.getById("live")).publishedAt;
  const after = await store.caseStudies.update("live", { status: "published", publishedAt: new Date("2030-01-01") });
  assert.equal(after.publishedAt, before);
  assert.ok((await store.caseStudies.update("draft", { status: "published" })).publishedAt);
  assert.equal((await store.caseStudies.page()).items.length, 2);
  assert.equal((await store.caseStudies.page()).items[0].content, undefined);
});

test("videos and campaigns", async () => {
  const video = (order, status) => ({
    clientName: "c", companyName: "co", shortDescription: "d", youtubeUrl: "u", videoId: "v", order, status,
  });
  await store.videos.create(video(2, "published"));
  await store.videos.create(video(1, "published"));
  await store.videos.create(video(0, "draft"));
  assert.deepEqual((await store.videos.listPublished()).map((v) => v.order), [1, 2]);
  assert.equal((await store.videos.page()).items.length, 3);
  await store.campaigns.create({ name: "n", active: true });
  assert.equal((await store.campaigns.active(3)).length, 1);
});

test("rate limit counter is exact under parallel requests", async () => {
  const hits = await Promise.all(Array.from({ length: 8 }, () => firestoreLimitStore.hit("parallel", 60_000)));
  assert.deepEqual(hits.map((h) => h.count).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8]);
  await firestoreLimitStore.undo("parallel");
  assert.equal((await firestoreLimitStore.hit("parallel", 60_000)).count, 8);
  await firestoreLimitStore.clear("parallel");
  assert.equal((await firestoreLimitStore.hit("parallel", 60_000)).count, 1);
});

test("migration: dry run writes nothing, reruns do not duplicate", async () => {
  const id = (hex) => ({ toString: () => hex, getTimestamp: () => new Date("2024-03-04T00:00:00Z") });
  const records = {
    campaigns: [{ _id: id("c1"), name: "Migrated", active: false }],
    blogs: [{ _id: id("b1"), slug: "old-post", title: "Old", content: "<p>ok</p><script>x</script>" }],
    leads: [{ _id: id("l1"), name: "Old", email: "o@example.test", message: "m" }, { _id: id("l2"), name: "No email" }],
  };
  const source = (name) => records[name] ?? [];
  const by = (reports, name) => reports.find((r) => r.collection === name);
  const exists = async () => (await adminDb().doc("blogs/old-post").get()).exists;

  const dry = await migrate(adminDb(), source);
  assert.equal(by(dry, "blogs").imported, 1);
  assert.equal(await exists(), false);

  const first = await migrate(adminDb(), source, { apply: true });
  assert.equal(by(first, "leads").imported, 1);
  assert.equal(by(first, "leads").failed.length, 1);
  assert.equal(by(first, "campaigns").imported, 1);
  const stored = (await adminDb().doc("campaigns/c1").get()).data();
  assert.equal(stored.createdAt.toDate().toISOString(), "2024-03-04T00:00:00.000Z");
  assert.equal((await adminDb().doc("blogs/old-post").get()).data().content, "<p>ok</p>");

  const again = await migrate(adminDb(), source, { apply: true });
  assert.equal(by(again, "leads").imported, 0);
  assert.equal(by(again, "leads").skipped, 1);
  assert.deepEqual(by(again, "blogs").different, []);

  await adminDb().doc("campaigns/c1").update({ name: "Edited since" });
  assert.deepEqual(by(await migrate(adminDb(), source, { apply: true }), "campaigns").different, ["c1"]);
});
