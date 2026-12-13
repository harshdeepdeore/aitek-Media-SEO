import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sanitizeFields, sanitizeRichText as clean } from "../lib/sanitize.ts";

// Nothing executable or navigable to code may survive.
const DANGEROUS = /<\s*(script|iframe|object|embed|form|input|svg|math|style|link|meta|base|frame)\b|\son\w+\s*=|(href|src)\s*=\s*"\s*(javascript|vbscript|data)\s*:|expression\s*\(|url\s*\(/i;

test("scripts are removed with their contents", () => {
  for (const html of [
    "<p>a</p><script>alert(1)</script>",
    "<SCRIPT SRC=//evil.test/x.js></SCRIPT><p>a</p>",
    "<p>a<script>alert(1)",
    "<scr<script>ipt>alert(1)</script>",
  ]) {
    const out = clean(html);
    assert.doesNotMatch(out, DANGEROUS, html);
    assert.doesNotMatch(out, /alert\(1\)<\/script/i, html);
  }
  assert.equal(clean("<p>a</p><script>alert(1)</script>"), "<p>a</p>");
});

test("event handler attributes are removed", () => {
  for (const html of [
    '<img src="https://x.test/a.png" onerror="alert(1)">',
    '<p onclick="alert(1)">a</p>',
    '<a href="https://x.test" onmouseover=alert(1)>a</a>',
    '<img src=x OnLoad="alert(1)">',
    '<div onfocus="alert(1)" autofocus tabindex="0">a</div>',
    '<body onload=alert(1)><p>a</p></body>',
  ]) assert.doesNotMatch(clean(html), DANGEROUS, html);
});

test("unsafe link and image addresses are removed", () => {
  for (const url of [
    "javascript:alert(1)", "JaVaScRiPt:alert(1)", " javascript:alert(1)", "java\tscript:alert(1)",
    "&#106;avascript:alert(1)", "vbscript:msgbox(1)", "data:text/html;base64,PHNjcmlwdD4=", "//evil.test/x",
  ]) {
    assert.doesNotMatch(clean(`<a href="${url}">link</a>`), /href=/, `link ${url}`);
    assert.doesNotMatch(clean(`<img src="${url}">`), /src=/, `image ${url}`);
  }
  assert.doesNotMatch(clean('<img src="data:image/svg+xml;base64,PHN2Zz4=">'), /data:/);
});

test("embedding, forms, SVG and page-level tags are removed", () => {
  for (const html of [
    '<iframe src="https://evil.test"></iframe>', '<object data="x.swf"></object>', '<embed src="x">',
    '<form action="https://evil.test"><input name="password"></form>', "<svg><script>alert(1)</script></svg>",
    "<math><mi xlink:href=\"javascript:alert(1)\">a</mi></math>", '<meta http-equiv="refresh" content="0;url=//evil.test">',
    "<style>body{display:none}</style>", '<base href="https://evil.test/">', '<link rel="stylesheet" href="//evil.test">',
  ]) assert.doesNotMatch(clean(html), DANGEROUS, html);
});

test("dangerous styles are dropped", () => {
  const out = clean('<span style="background:url(javascript:alert(1)); width: expression(alert(1)); position:fixed; color: red">a</span>');
  assert.equal(out, '<span style="color:red">a</span>');
});

test("links opening a new tab cannot control the opener", () => {
  assert.match(clean('<a href="https://x.test" target="_blank" rel="opener">a</a>'), /rel="noopener noreferrer nofollow"/);
});

test("ordinary editor content is kept", () => {
  const html =
    '<h2>Title</h2><h3>Sub</h3><p><strong>bold</strong> <em>italic</em> <u>under</u> <s>gone</s></p>' +
    "<ul><li><p>one</p></li></ul><ol><li><p>two</p></li></ol><blockquote><p>quote</p></blockquote>" +
    '<pre><code class="language-js">const a = 1;</code></pre><hr />' +
    '<p><a href="https://example.com/page">link</a> <a href="mailto:a@example.com">mail</a> <a href="/contact">local</a></p>' +
    '<img src="https://res.cloudinary.com/demo/image/upload/v1/a.webp" alt="A" />' +
    '<p style="text-align:center"><span style="color:#ff6b2c">orange</span></p>';
  assert.equal(clean(html), html);
});

test("cleaning twice changes nothing, and non-text input gives an empty string", () => {
  const once = clean('<p onclick="x()">a & b < c</p>');
  assert.equal(clean(once), once);
  for (const value of [undefined, null, 5, {}, []]) assert.equal(clean(value), "");
});

test("request bodies: only named text fields change", () => {
  const body = sanitizeFields({ content: "<p>a</p><script>1</script>", title: "<b>t</b>" }, ["content", "solution"]);
  assert.deepEqual(body, { content: "<p>a</p>", title: "<b>t</b>" });
});

test("every place that renders or stores rich text goes through the sanitiser", () => {
  for (const file of ["app/(website)/blogs/[slug]/page.tsx", "app/(website)/case-studies/[slug]/page.tsx"]) {
    const source = readFileSync(file, "utf8");
    const sinks = [...source.matchAll(/__html:\s*([^}]+)\}/g)].map((m) => m[1].trim());
    assert.ok(sinks.length > 0, file);
    for (const sink of sinks) assert.match(sink, /^sanitizeRichText\(/, `${file}: ${sink}`);
  }
  for (const file of ["app/api/blogs/route.ts", "app/api/blogs/[id]/route.ts", "app/api/admin/case-studies/route.ts", "app/api/admin/case-studies/[id]/route.ts"]) {
    const source = readFileSync(file, "utf8");
    const reads = (source.match(/await req\.json\(\)/g) || []).length;
    const cleaned = (source.match(/sanitizeFields\(await req\.json\(\)/g) || []).length;
    assert.equal(cleaned, reads, file);
  }
});
