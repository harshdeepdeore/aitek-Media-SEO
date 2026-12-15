import { test } from "node:test";
import assert from "node:assert/strict";
import { ENQUIRY_LIMITS, readEnquiry, validateEnquiry } from "../lib/security/enquiry-input.ts";
import { SERVICE_PRICING } from "../lib/service-pricing.ts";

const good = { name: "Asha Rao", email: "asha@example.com", subject: "Web Development", message: "Hello,\nwe need a site." };
const post = (body, type = "application/json") =>
  new Request("http://test.local/api/contact", { method: "POST", headers: type ? { "content-type": type } : {}, body });

test("a normal enquiry is accepted and trimmed", async () => {
  const result = await readEnquiry(post(JSON.stringify({ ...good, name: "  Asha Rao  " })));
  assert.deepEqual(result, { ok: true, data: good });
  assert.equal(validateEnquiry({ ...good, subject: "" }).data.subject, "General Inquiry");
});

test("every subject the service pages can preselect fits", () => {
  for (const service of Object.values(SERVICE_PRICING)) {
    for (const plan of service.packages) {
      const subject = `${service.name}: ${plan.name} (${plan.price} ${plan.unit})`;
      assert.equal(validateEnquiry({ ...good, subject }).ok, true, subject);
    }
  }
});

test("required fields must be present and not blank", () => {
  for (const field of ["name", "email", "message"]) {
    for (const value of [undefined, null, "", "   "]) {
      assert.equal(validateEnquiry({ ...good, [field]: value }).ok, false, `${field}=${value}`);
    }
  }
});

test("maximum lengths are enforced", () => {
  for (const [field, limit] of Object.entries(ENQUIRY_LIMITS)) {
    const value = field === "email" ? `${"a".repeat(limit)}@example.com` : "a".repeat(limit + 1);
    assert.equal(validateEnquiry({ ...good, [field]: value }).ok, false, field);
  }
  assert.equal(validateEnquiry({ ...good, message: "a".repeat(ENQUIRY_LIMITS.message) }).ok, true);
});

test("wrong types, unknown fields, bad addresses and header injection are refused", () => {
  for (const body of [null, [], "text", 7, { ...good, name: 7 }, { ...good, name: { $ne: null } },
    { ...good, message: ["a"] }, { ...good, status: "closed" }, { ...good, __extra: 1 },
    { ...good, email: "asha" }, { ...good, email: "asha@example" }, { ...good, email: "a@b.com, c@d.com" },
    { ...good, name: "Asha\r\nBcc: x@y.com" }, { ...good, subject: "Hi\nBcc: x@y.com" },
    { ...good, message: "bad\u0000byte" }]) {
    assert.equal(validateEnquiry(body).ok, false, JSON.stringify(body));
  }
});

test("malformed requests get the right status", async () => {
  const status = async (request) => (await readEnquiry(request)).status;
  assert.equal(await status(post("{not json")), 400);
  assert.equal(await status(post("")), 400);
  assert.equal(await status(post(JSON.stringify(good), "text/plain")), 415);
  assert.equal(await status(post("name=a", "application/x-www-form-urlencoded")), 415);
  assert.equal(await status(post(JSON.stringify({ ...good, message: "a".repeat(30_000) }))), 413);
});
