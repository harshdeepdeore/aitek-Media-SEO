# AITEKMEDIA SEO Audit Report

| | |
|---|---|
| Date | 12 December 2026 |
| Branch / commit | `fix/homepage-seo` at `41157b6` |
| Stack | Next.js 15.5.28 (App Router), React 19.1, TypeScript, Tailwind CSS 4 |
| Scope | Audit only. No application code, content, styling or dependencies changed. |
| Update | **D1, D2 and the image upload part of D24 were fixed locally after the audit. Not pushed or deployed.** All other findings are as audited. |

**Method**

- Code review of the public routes, metadata, data models, API routes and main components.
- `tsc --noEmit` and `eslint` on the project.
- `npm run build` and `next start` on an **isolated copy** (your dev server on port 3000 was using `.next`), then a crawl of the rendered pages and spot checks in a browser at desktop and 375 px widths.
- A few read-only requests to the public pages of `www.aitekmedia.com`. No live admin or API routes were requested.

**Limits**

- There is no `.env` file, so there was no database. Blog posts and case studies could **not** be tested with real content.
- No Lighthouse or PageSpeed run, so there are no measured Core Web Vitals or contrast results.
- Structured data was parsed and reviewed by hand, not run through Google's Rich Results Test.
- `npm audit` was not run.

---

## 1. Overall SEO readiness assessment

**Not ready.** The homepage foundations are good, but security holes, an out-of-date live site and several indexing defects need fixing first.

| Area | Status |
|---|---|
| Security (affects SEO through spam and defacement risk) | D1 and D2 **fixed locally, not deployed**; live exposure unverified (E2); upload fix (D24) also local only; other risks open |
| Deployment of SEO work to the live site | **Critical**: not live |
| Homepage metadata and schema | Good |
| Crawl and indexing (sitemap, duplicates, canonicals) | Needs work |
| Service pages | Weak: shared content, broken H1 text, wrong pricing |
| Blog and case studies | Weak: no canonical, no schema, not in sitemap |
| Performance | Unmeasured; clear risks present |
| Accessibility | Several usability problems |

**Fix these first**

1. Deploy the admin authentication fix (D1, D2: fixed locally only) and check the live site (E2).
2. The live site is an older version: no `robots.txt`, no `sitemap.xml`, service URLs return 404 (D3).
3. Service page H1s have no spaces between words in the HTML text (D4).
4. Blog and case study pages have no canonical or structured data and are missing from the sitemap (B1, C1, C2).
5. The three-packages-per-service pricing requirement is not met (D9).

---

## A. Already implemented and working

No problem was found in these items, so the correction is "keep" and the priority is Low.

| ID | File | Current implementation | Problem | Correction | Priority |
|---|---|---|---|---|---|
| A1 | `app/layout.tsx:12-20` | `metadataBase`, title template, default description, `lang="en"`, `next/font` with `display: swap` | None found | Keep | Low |
| A2 | `app/(website)/page.tsx:20-64` | Homepage title (56 characters), description, canonical, robots and googlebot directives, Open Graph, Twitter card | Minor items only (B2, B3) | Keep | Low |
| A3 | `app/(website)/page.tsx:66-143` | `Organization`, `WebSite` and `WebPage` JSON-LD linked by `@id`; parses as valid JSON | No structural error found (enhancements in B9) | Keep | Low |
| A4 | `components/Hero.tsx:37-45` | One H1: "AI-Powered Digital Marketing Agency in Pune" | None with the wording (load behaviour in D10) | Keep wording | Low |
| A5 | `app/robots.ts` | Allows `/`, disallows `/api/` and `/admin/`, names the sitemap | None for public pages | Keep | Low |
| A6 | `app/(website)/services/[slug]/layout.tsx` | Unique title, description, canonical and social tags for each service | Rendering placement in B4 | Keep | Low |
| A7 | `app/(website)/services/[slug]/page.tsx:228-258` | `Service` JSON-LD on each service page, linked to the organization | None structural | Keep | Low |
| A8 | `app/(website)/blogs/page.tsx`, `case-studies/page.tsx`, `contact/layout.tsx` | Title, description and canonical on each | Social tags missing (B3) | Keep | Low |
| A9 | `Navbar.tsx`, `Footer.tsx`, `ServicesSection.tsx`, `TrustCapabilityStrip.tsx` | All six services linked with real `<a href>`; homepage anchors `#services`, `#industries`, `#about` exist | None; no broken internal link found on crawled pages | Keep | Low |
| A10 | Next.js defaults | Unknown URLs return 404 with `noindex`; `/contact/` redirects (308) to `/contact` | None (exceptions in D7, D11) | Keep | Low |
| A11 | `components/TrustCapabilityStrip.tsx` | Client logos have descriptive alt text; the duplicated marquee set has empty alt and `aria-hidden` | None | Keep | Low |
| A12 | `components/FAQSection.tsx` | Homepage FAQ answers are all in the HTML; real buttons with `aria-expanded` | None | Keep | Low |
| A13 | `components/Hero.tsx`, `Navbar.tsx` | Clear primary CTA (`/contact`) and secondary CTA (`#services`); mobile menu button is labelled | None | Keep | Low |
| A14 | Tested at 375 px | No horizontal overflow on `/`, `/contact`, `/services/web-development` | None | Keep | Low |
| A15 | `tsconfig.json` | `tsc --noEmit` passes with 0 errors | None | Keep | Low |

---

## B. Implemented but needs improvement

### B1 · High: Blog and case study detail pages have no canonical URL
- **File:** `app/(website)/blogs/[slug]/page.tsx:50-75`, `app/(website)/case-studies/[slug]/page.tsx:34-49`
- **Current:** `generateMetadata` sets title, description and Open Graph only.
- **Problem:** URL variants (tracking parameters, both hostnames) are not consolidated by the page itself.
- **Correction:** Add `alternates.canonical` with the absolute slug URL, plus `og:url`.

### B2 · Medium: Social preview image is wrong
- **File:** `app/(website)/page.tsx:48-55`, `app/(website)/services/[slug]/layout.tsx:37-50`, `public/assets/logo.png`
- **Current:** `logo.png` is declared as 1200×630.
- **Problem:** The file is actually a 4500×4500 square with wide white margins, so previews will be cropped or letterboxed. Every service shares it.
- **Correction:** Create a real 1200×630 share image (ideally one per service) and declare its true size.

### B3 · Medium: Open Graph and Twitter tags are missing on listing and contact pages
- **File:** `app/(website)/blogs/page.tsx:7-16`, `case-studies/page.tsx:12-21`, `contact/layout.tsx`
- **Current:** `/blogs` and `/case-studies` have no social tags; `/contact` has no image.
- **Problem:** Shared links have weak or empty previews.
- **Correction:** Add `openGraph` and `twitter` blocks, or set site-wide defaults in the root layout.

### B4 · Medium: Service page `<title>` and meta tags render in `<body>`
- **File:** `app/(website)/services/[slug]/layout.tsx`
- **Current:** The route is rendered on demand, and Next.js streams the metadata after `</head>` for Googlebot, Chrome and GPTBot user agents. Bingbot and Facebook get it in `<head>`. It stayed outside `<head>` after hydration in the browser.
- **Problem:** Google can handle this, but other crawlers and SEO tools may miss the title and canonical. The pages are also uncacheable (`no-store`).
- **Correction:** Add `generateStaticParams` (and consider `dynamicParams = false`) in the service layout. This should prerender the pages with tags in `<head>`; verify after the change. It would also fix D11.

### B5 · High: Service page titles and H1s miss the search terms
- **File:** `lib/servicesData.ts` (`title`, `hero.headline`, `hero.subheadline`)
- **Current:** Titles are "<Service> | Aitekmedia". H1s are slogans. "Pune" appears **0 times** in the main content of all six pages.
- **Problem:** Weak match for queries such as "PPC agency in Pune". The web page says "Web Development" while navigation says "Website Design & Development".
- **Correction:** Add separate `seoTitle` and `seoDescription` fields (for example "PPC & Google Ads Agency in Pune"), and work the service name and location into visible copy. Needs content approval. See section 3.

### B6 · Low: Meta descriptions are slightly long
- **File:** `app/(website)/page.tsx:25`, `lib/servicesData.ts`, `contact/layout.tsx`
- **Current:** 147–167 characters; service pages reuse the hero paragraph.
- **Problem:** Some will be truncated in results.
- **Correction:** Write dedicated descriptions of about 150–160 characters.

### B7 · High: Service pages share most of their content
- **File:** `app/(website)/services/[slug]/page.tsx:330, 383-409, 424-425, 434-471, 588`
- **Current:** About 320 of 576–615 words in each page's main content are identical on all six (positioning block, statistics, testimonials, pricing, badges). Only about 250–295 words differ.
- **Problem:** Thin, template-like pages compete poorly and look near-duplicate.
- **Correction:** Move shared blocks into per-service data and add service-specific deliverables, process, examples and FAQs.

### B8 · Medium: Generic image alt text on service pages
- **File:** `app/(website)/services/[slug]/page.tsx:347-353, 415, 421, 523`
- **Current:** "Service preview", "Showcase 1", "Showcase 2", "Pain Point Visual" on every service.
- **Problem:** Describes nothing for screen readers or image search.
- **Correction:** Add alt text per image in `servicesData.ts`, or empty alt for purely decorative images.

### B9 · Medium: Organization schema is incomplete
- **File:** `app/(website)/page.tsx:69-113`
- **Current:** `Organization` with address, phone, email, `areaServed`, `knowsAbout`; homepage only.
- **Problem:** No `sameAs`, `geo`, opening hours or local business type, although there is a physical office.
- **Correction:** Use `ProfessionalService` (a `LocalBusiness` subtype) for the same `@id`, add `sameAs`, `geo`, `openingHoursSpecification` and `contactPoint` with **confirmed** values. Do not add ratings or reviews that cannot be shown on the page. Consider emitting it site-wide, once.

### B10 · Low: `Service` schema could say more
- **File:** `app/(website)/services/[slug]/page.tsx:228-251`
- **Current:** Name, description, URL, provider, area.
- **Problem:** No `serviceType` or `image`.
- **Correction:** Add both. Add `Offer` data only once final, visible prices exist.

### B11 · Medium: Weak internal linking from service pages
- **File:** `app/(website)/services/[slug]/page.tsx`
- **Current:** Body links go to `/case-studies` and three client websites. "Book" buttons open a Cal.com popup.
- **Problem:** No links to related services, articles or `/contact`.
- **Correction:** Add contextual links to two or three related services, relevant posts and case studies, and one `/contact` link.

### B12 · Medium: Service FAQ answers are missing from the HTML
- **File:** `app/(website)/services/[slug]/page.tsx:90-143`
- **Current:** Only the open answer is rendered (`AnimatePresence`).
- **Problem:** Closed answers are not in the server HTML, so crawlers may not see them.
- **Correction:** Keep all answers in the DOM and animate visibility, as `components/FAQSection.tsx` does.

### B13 · Medium: Build ignores lint and type errors
- **File:** `next.config.ts:9-16`
- **Current:** `eslint.ignoreDuringBuilds` and `typescript.ignoreBuildErrors` are `true`.
- **Problem:** Broken code can ship unnoticed. TypeScript currently passes; ESLint does not (section 4).
- **Correction:** Remove the TypeScript override now; remove the ESLint one after fixing its errors.

### B14 · Medium: Large, unoptimised images
- **File:** `public/assets/clients/*`, `components/TrustCapabilityStrip.tsx:104-120`, `LatestBlog.tsx`, `blogs/page.tsx:62`, case study pages
- **Current:** Raw `<img>` tags (17 lint warnings). Ten client logos total about 1.9 MB; `10.png` is 4500×4500 and 903 KB, shown at 64 px high or less.
- **Problem:** Wasted bandwidth, slower loading, possible layout shift.
- **Correction:** Use `next/image` with dimensions, or resize the source files. Appearance need not change.

### B15 · Low: `next/image` without `sizes`
- **File:** `app/(website)/services/[slug]/page.tsx:347, 415, 421, 450, 523`
- **Current:** `fill` images default to `sizes="100vw"`.
- **Problem:** Desktop grid images download larger than needed.
- **Correction:** Add accurate `sizes`.

### B16 · Low: Fonts and icon are heavier than needed
- **File:** `app/layout.tsx:5-10`, `app/icon.png`
- **Current:** Six Poppins weights preloaded; 4500×4500, 278 KB icon; `/favicon.ico` returns 404.
- **Problem:** Extra requests and bytes.
- **Correction:** Drop unused weights; supply a small icon (a multiple of 48 px) and `favicon.ico`.

### B17 · Medium: Heavy client-side rendering on service pages
- **File:** `app/(website)/services/[slug]/page.tsx:1`
- **Current:** The whole page is `"use client"`; first-load JS is 189 kB (homepage 191 kB). All services' data ships to the browser.
- **Problem:** Hydration cost may hurt interaction and loading metrics.
- **Correction:** Make the page a server component and isolate animated or interactive parts, with no visual change.

---

## C. Missing functionality

### C1 · High: Blog posts and case studies are not in the sitemap
- **File:** `app/sitemap.ts`
- **Current:** A hard-coded list of 12 URLs.
- **Problem:** New content is not submitted to search engines.
- **Correction:** Query published posts and case studies, use `updatedAt` for `lastModified`, and revalidate.

### C2 · High: No `BlogPosting` or case study structured data
- **File:** `app/(website)/blogs/[slug]/page.tsx`, `case-studies/[slug]/page.tsx`
- **Current:** None.
- **Problem:** Search engines get no explicit headline, author, image or dates.
- **Correction:** Add `BlogPosting` (headline, image, author, publisher, `datePublished`, `dateModified`, `mainEntityOfPage`); use `Article` for case studies.

### C3 · High: Case study SEO fields are saved but never used
- **File:** `models/CaseStudy.ts`, `app/admin/case-studies/*`, `case-studies/[slug]/page.tsx:34-49`
- **Current:** Admins can enter `metaTitle`, `metaDescription`, `keywords` and `schemaMarkup`; the public page uses only `title` and `excerpt`.
- **Problem:** Editors' work has no effect.
- **Correction:** Use these fields with fallbacks. Validate custom JSON-LD before output and avoid duplicating the generated `Article`.

### C4 · Medium: No `BreadcrumbList` schema
- **File:** service, blog and case study detail pages
- **Current:** None.
- **Problem:** No explicit hierarchy for search results.
- **Correction:** Add breadcrumbs (Home → section → page). Note there is no `/services` index page (D14).

### C5 · Low: No `FAQPage` schema
- **File:** `components/FAQSection.tsx`, `lib/servicesData.ts`
- **Current:** Visible FAQs, no markup.
- **Problem:** Minimal. Google limited FAQ rich results to government and health sites in 2023, so expect no rich result here; check current documentation.
- **Correction:** Optional. If added, match visible text exactly (after B12).

### C6 · Medium: No last-updated date for blog posts
- **File:** `app/(website)/blogs/[slug]/page.tsx:64, 146-149`
- **Current:** Only the publish date is shown and tagged.
- **Problem:** Updates are invisible to readers and crawlers.
- **Correction:** Add `modifiedTime` and show "Updated" when it differs.

### C7 · Medium: No privacy policy or terms pages
- **File:** `components/Footer.tsx:50-56`
- **Current:** Marked "Soon"; `/privacy` and `/terms` return 404.
- **Problem:** Forms collect personal data without a policy, which harms trust and may breach legal or ad platform requirements.
- **Correction:** Publish both (business and legal input needed).

### C8 · Medium: No analytics or search verification in code
- **File:** `app/layout.tsx` (nothing found in `app/`, `components/`, `lib/`)
- **Current:** No GA4, Tag Manager or verification tag.
- **Problem:** SEO results and leads cannot be measured from this codebase.
- **Correction:** Add GA4 (with consent handling) and conversion events. Verification can be done by DNS instead of a tag.

### C9 · Medium: Social profile links are placeholders
- **File:** `components/Footer.tsx:218-245`
- **Current:** Facebook, Instagram, LinkedIn and X all point to `#`.
- **Problem:** Dead links and no entity signals.
- **Correction:** Add real profile URLs (also to `sameAs`) or hide the icons.

---

## D. Technical errors and risks

### D1 · Critical: Admin and write APIs had no authentication
**Status: ✅ Fixed locally, not deployed.** Stored HTML sanitisation is still open (D24).
- **File:** `app/api/admin/**`, `app/api/blogs/**`, admin server actions, `middleware.ts`, `lib/auth/`
- **Current (at audit):** Middleware covered `/admin/*` pages only. No route handler checked a session, and anonymous requests reached the handlers.
- **Problem:** Anyone who could reach the site could read, edit or delete leads (personal data), and create, edit or delete posts, case studies and videos. Stored HTML is rendered unescaped, so injected scripts and spam links are possible.
- **Correction applied:** All 17 admin handlers and the three admin server actions verify the session themselves; middleware is a second layer. Unauthenticated API requests get 401. Video testimonials for the public site now come from `/api/video-testimonials` (published only).
- **Tested:** on an isolated build with an in-memory database stand-in, with and without middleware. Not tested against real MongoDB.
- **Still to do:** deploy, then check the data for tampering. **If the old routes are deployed, treat this as urgent.**

### D2 · Critical: Admin session cookie was forgeable
**Status: ✅ Fixed locally, not deployed.**
- **File:** `lib/auth/session.ts`, `lib/actions/auth.ts`, `middleware.ts`
- **Current (at audit):** The cookie value was `"true"` and middleware checked only that a cookie existed.
- **Problem:** Login could be bypassed without the password.
- **Correction applied:** HMAC-SHA256 signed session with an 8-hour expiry, `HttpOnly`, `Secure` in production, `SameSite=Strict`. Made-up, altered, unsigned and expired values are rejected.
- **Still to do:** set `ADMIN_SESSION_SECRET` (at least 32 characters) in the host before deploying, or nobody can log in. Change the admin password.

### D3 · Critical: The live site does not run this code
- **File:** deployment (not a source file)
- **Current:** On 12 December 2026, `https://www.aitekmedia.com/` had title "Aitek Media Agency", description "Premium digital solutions." and no canonical. `/robots.txt`, `/sitemap.xml` and `/services/seo-ai-search` returned 404. `/blogs`, `/case-studies` and `/contact` returned 200.
- **Problem:** None of the SEO work on this branch is helping yet.
- **Correction:** Confirm which branch Vercel deploys. Deploy after D1 and D2. List currently indexed URLs first and redirect any that will disappear.

### D4 · High: Service page H1 text has no spaces
- **File:** `app/(website)/services/[slug]/page.tsx:41-72`
- **Current:** Each word is a separate `<span>`, spaced only by CSS `gap`. The H1 text reads `Bediscoveredwhencustomerssearch—andwhentheyaskAI.`
- **Problem:** Crawlers and assistive technology reading the text can get one long word.
- **Correction:** Add a real space between the spans (`{" "}`) and check the layout is unchanged.

### D5 · High: Blog listing is frozen at build time
- **File:** `app/(website)/blogs/page.tsx:19-36`
- **Current:** The build marks `/blogs` as static, with a one-year shared cache and no revalidation.
- **Problem:** Posts published after deployment will not appear, so they get no internal link. A database error during build freezes an empty page.
- **Correction:** Add `revalidate`, or call `revalidatePath("/blogs")` after every admin change.

### D6 · High: Duplicate service page `/services/marketing`
**Status: fixed locally.** The address now redirects permanently to `/services/performance-marketing` and is removed from the sitemap.
- **File:** `lib/servicesData.ts:106-141`, `app/sitemap.ts:57`
- **Current:** A second "PPC & Performance Marketing" page with the same title, H1 and description, its own canonical, and a sitemap entry. It is not linked internally.
- **Problem:** Duplicate content competing with `/services/performance-marketing`.
- **Correction:** Permanently redirect it to `/services/performance-marketing` and remove it from the data and sitemap.

### D7 · High: Database failures are reported as 404
- **File:** `blogs/[slug]/page.tsx:31-47`, `case-studies/[slug]/page.tsx:16-31`
- **Current:** Any query error returns `null`, which calls `notFound()`.
- **Problem:** A temporary outage tells Google the pages are gone. Listing pages show an empty state with status 200.
- **Correction:** Let errors surface as 500; return 404 only when the record does not exist.

### D8 · High: Homepage "Insights" cards are placeholders
- **File:** `components/LatestBlog.tsx` (`BLOG_POSTS`)
- **Current:** Three hard-coded cards about storytelling, design systems and Framer, with dates, all linking to `/blogs`. The code comment calls them genuine articles.
- **Problem:** They do not open articles (unless matching posts exist, no article is reachable from them) and the topics do not match the services.
- **Correction:** Show the three newest posts from the database with their real URLs, using the same design.

### D9 · High: Pricing requirement is not met
**Status: implemented locally on 13 December 2026 for the six service pages, not pushed or deployed.** Three packages per service from the supplied pricing brief. `/services/marketing` and `/services/technology-saas` still show the old four packages. Prices and terms need business owner approval before publishing.

**Open approval items (committing this code does not approve any price or wording for publishing):**
- **AI Creative Growth Subscription (₹29,999/month):** shown with the brief's wording. The brief requires clarifying, before publishing, whether the "2 ad-ready variations" are additional videos or alternate exports within the 4-video allowance. **Unresolved.**
- Starting prices, tax treatment ("Taxes are extra"), margins, deliverable quantities and definitions, revision limits, turnaround, package names, terms and exclusions.
- Automation care plans (Workflow Care, Automation Support, Managed Automation): the brief gives names and prices only; monitoring, response times, change hours and support channels are undefined.
- Page titles, meta descriptions and section headings written during implementation.
- Enquiry delivery: package preselection was tested; no test enquiry was sent.

**As audited, before these pages were built:**
- **File:** `components/PlansSection.tsx:7-61`, `lib/servicesData.ts`, `services/[slug]/page.tsx:588`
- **Current:** One hard-coded list of **four web development** packages (₹15k, ₹25k, ₹40k, ₹75k) appears on every service page. `servicesData.ts` has no pricing data.
- **Problem:** The requirement is three relevant packages for each of six services (18). Zero services meet it: five show unrelated packages and web development shows four. Visitors to the SEO page are offered e-commerce builds.
- **Correction:** Add a `plans` array of three to each service and pass it to `PlansSection`, keeping the design (the desktop grid is four columns, so it needs a three-column setting). Prices and inclusions must come from you.

### D10 · High: Main headings start invisible
- **File:** `components/Hero.tsx:37-45`, `services/[slug]/page.tsx:41-72, 290-336`
- **Current:** The server HTML sets the H1 and hero text to `opacity:0` until JavaScript runs the animation.
- **Problem:** Likely delays Largest Contentful Paint on slower phones; with no JavaScript the text stays hidden.
- **Correction:** Render above-the-fold text visible and animate only position, or use CSS animation. Measure before and after.

### D11 · Low: Some service URLs crash
- **File:** `services/[slug]/layout.tsx:10`, `page.tsx:170`
- **Current:** `/services/constructor` and `/services/toString` return 500 with title "undefined | Aitekmedia". Unknown slugs return 404 with title "Service | Aitekmedia | Aitekmedia".
- **Problem:** Inherited object keys pass the existence check; the fallback title repeats the brand.
- **Correction:** Check with `Object.hasOwn(SERVICES_DATA, slug)`; change the fallback title to "Service not found".

### D12 · High: Blog and case study text is unstyled
- **File:** `blogs/[slug]/page.tsx:174-187`, `case-studies/[slug]/page.tsx:136-149, 217-220`, `app/globals.css`, `package.json`
- **Current:** Pages use `prose` classes, but `@tailwindcss/typography` is not installed; the built CSS has no `.prose` rules.
- **Problem:** Headings, lists and paragraphs inside articles are likely to look the same, hurting readability. Not visually confirmed with real content.
- **Correction:** Check a real article first. If confirmed, add the plugin or equivalent CSS (a dependency or styling change that needs your approval).

### D13 · Medium: Sitemap data is inaccurate
- **File:** `app/sitemap.ts`
- **Current:** Every `lastModified` is the build time. It includes the duplicate `/services/marketing` and `/services/technology-saas`, which is not one of the six and is not linked.
- **Problem:** Google may ignore unreliable dates; off-strategy pages are submitted.
- **Correction:** Use real dates or omit them; decide whether to keep the SaaS page (and link it) or redirect it.

### D14 · Low: No `/services` or `/about` page and no redirect rules
- **File:** `next.config.ts`, `app/(website)/`
- **Current:** Both return 404; "About" is a homepage anchor. No redirects are configured.
- **Problem:** Typed or old URLs dead-end.
- **Correction:** Add redirects according to the live URL list (E3).

### D15 · Medium: Blog listing heading is hidden under the fixed navigation
- **File:** `app/(website)/blogs/page.tsx:42`, `components/Navbar.tsx:75`
- **Current:** The page has `py-12`; the navigation floats over the top. Seen in the browser: "Our Latest Insights" is covered.
- **Problem:** The H1 is unreadable. The blog detail page also has its own sticky bar at the same height, which may collide.
- **Correction:** Increase top padding as on the case studies page; check the detail page with real content. (Visual change: needs approval.)

### D16 · Medium: Wrong or inconsistent blog author and descriptions
- **File:** `models/Blog.ts:23`, `app/admin/blogs/new/page.tsx:26`, `[id]/edit/page.tsx:27`, `blogs/[slug]/page.tsx:60, 63`
- **Current:** Author defaults are "Thinqit Agency" and "Aitek Agency". The description fallback cuts raw HTML; `og:description` has no fallback.
- **Problem:** Another or unofficial brand name can appear publicly; tags may show in snippets. No real author expertise is shown.
- **Correction:** Use real author names (or "Aitekmedia"), update existing records, and strip HTML for fallbacks.

### D17 · Medium: Case study page content errors
- **File:** `case-studies/[slug]/page.tsx:41, 111, 135, 145, 148, 194, 214-222`
- **Current:** Title becomes "X | Aitek Case Studies | Aitekmedia". With no `solution`, `content` is printed twice. "Challenge" and "Solution" are paragraphs, not headings. "5 min read" is fixed. Testimonial alt is "Author".
- **Problem:** Duplicate content, broken heading hierarchy, inaccurate details.
- **Correction:** Return the plain title, render "Deep Dive" only when `solution` exists, use `<h2>`, calculate reading time, use the author's name.

### D18 · Medium: Publish dates are reset on every edit
- **File:** `app/api/admin/case-studies/route.ts:84-93`, `[id]/route.ts:13-21`
- **Current:** Saving a published case study sets `publishedAt` to now.
- **Problem:** Original dates are lost.
- **Correction:** Set it only when first published.

### D19 · Medium: Unverified or contradictory claims
- **File:** `services/[slug]/page.tsx:222-226, 330, 399-425, 446-467`, `PlansSection.tsx:18, 31`, `contact/page.tsx:183`, `servicesData.ts:247, 369`
- **Current:** "+240% Conversion Lift", "30+ Launches", "24/7 Response" on every service. Also "48-hour response time" and "within 24 hours". Client testimonial cards show a play button over stock photos (a different photo per page) and open the client's website, not a video. The same web-project summaries appear on all services.
- **Problem:** Misleading to visitors, weak for trust signals, and a possible advertising-standards risk.
- **Correction:** Keep only claims you can prove, make response times consistent, and remove the play icon unless there is a video.

### D20 · Medium: Accessibility problems that affect use
- **File:** `contact/page.tsx:196-252`; `services/[slug]/page.tsx:94-111`; `blogs/[slug]/page.tsx:107-108, 196-201`; contact, blog and case study pages
- **Current:** All four contact fields have labels not linked to them. Service FAQs are clickable `<div>`s that cannot be reached by keyboard. Blog share buttons do nothing and two have no name. Those pages lack `<main>`; there is no skip link.
- **Problem:** Keyboard and screen reader users are blocked or misled.
- **Correction:** Add `htmlFor`/`id`, use `<button>` with `aria-expanded`, implement or remove share buttons, add `<main>`.

### D21 · Low: Admin pages lack `noindex`
- **File:** `app/admin/layout.tsx`
- **Current:** `/admin/login` uses the homepage title and description, has two H1s and links to admin sections. `robots.txt` blocks `/admin/` but does not prevent indexing of a linked URL.
- **Problem:** The login URL could appear in results.
- **Correction:** Add `robots: { index: false }` metadata.

### D22 · Medium: Contact form has no abuse protection
- **File:** `app/api/contact/route.ts`
- **Current:** Checks only that fields exist. No rate limit or spam check.
- **Problem:** Spam, inbox flooding, polluted lead data.
- **Correction:** Add server validation, rate limiting and a honeypot.

### D23 · Low: Motion, security headers and housekeeping
- **File:** `app/globals.css:13-20`, `next.config.ts`, eight components
- **Current:** The reduced-motion CSS does not stop Framer Motion's JavaScript animations (only `GrowthSystemVisual` handles it). No security headers are set in code and `x-powered-by` is sent. `images.domains` is deprecated. `BentoGrid`, `BookingModal`, `ComparisonSection`, `ContactForm`, `FeaturedProjects`, `GrowthPartner`, `ProjectWall` and `Testimonials` are not imported anywhere. The newsletter form only shows "opening soon".
- **Problem:** Minor usability, security and maintenance issues.
- **Correction:** Use `MotionConfig reducedMotion="user"`, add headers, switch to `remotePatterns`, remove unused files after confirmation.

### D24 · High: Image upload security and other risks remaining after D1 and D2

**Cloudinary uploads: ✅ fixed locally, not deployed. Not yet tested against a real Cloudinary account.** The other items listed at the end are still open.

- **File:** `app/api/admin/uploads/sign/route.ts`, `lib/cloudinary.ts`, `lib/cloudinary-preset.ts`, `lib/upload-rules.ts`, `lib/image-url.ts`, admin blog and case study screens
- **Current (at audit):** Both upload paths used an unsigned preset visible in browser code. Anyone with the cloud name and preset name could upload, with no server-side check of the user or the file.
- **Correction applied:**
  - Uploads are signed by an admin-only endpoint that signs a fixed set of parameters. The API secret stays on the server.
  - Before signing, the server reads the preset from Cloudinary and refuses unless it is Signed, allows only JPG, PNG and WebP, has overwrite off, sets no fixed public ID and keeps file names unique. This covers both upload paths.
  - Both paths upload as images (`/image/upload`; widget `resourceType: "image"`), one file at a time.
  - SVG and GIF are removed from the pickers. New SVG addresses are refused in the case study image field and API; an existing SVG cover can still be saved unchanged.
- **Tested:** isolated build with dummy values, a mocked preset lookup, simulated upload replies and an in-memory database. The real widget was used to confirm which parameters it asks to sign.

**Setup needed:** create a new Signed preset (allowed formats `jpg,png,webp`, overwrite off); set `CLOUDINARY_API_SECRET`, `NEXT_PUBLIC_CLOUDINARY_API_KEY` and `NEXT_PUBLIC_CLOUDINARY_SIGNED_PRESET`; deploy; verify real uploads; **then delete the unsigned preset.**

**Remaining upload limitations**
- **The old unsigned preset still accepts anonymous uploads** until it is deleted in Cloudinary. If it is deployed live, this risk is unchanged today.
- The 5 MB limit is checked in the browser only.
- Cloudinary does not include the resource type in signatures; the preset's allowed formats are what block other file kinds.
- A signature can be reused for one hour by the admin who obtained it.
- A successful preset check is remembered for 60 seconds, so a dashboard change takes up to a minute to apply.
- The SVG rule judges the address only. Images in article text, gallery and author image fields, and direct blog API calls are not checked.

**Other risks still open**
- Logins are not rate limited, stored HTML is not sanitised, there is no logout button and sessions cannot be revoked one by one (changing `ADMIN_SESSION_SECRET` ends all sessions). Contact form abuse is covered in D22.

---

## E. External verification required

| ID | Tool / file | Current implementation | Problem (unverified) | Correction / what to check | Priority |
|---|---|---|---|---|---|
| E1 | Vercel dashboard | Live site is an older version (D3) | Deployed branch and environment variables unknown | Confirm branch, `MONGODB_URI`, admin credentials | Critical |
| E2 | Live admin and APIs | Not requested during this audit | D1/D2 are fixed locally only and may apply to the live site | Owner to check; review data and logs | Critical |
| E3 | Search Console (Domain property) | No verification found in code | Ownership, indexed URLs, errors unknown | Verify by DNS; review Pages report, manual actions, security issues; export indexed URLs before deploying | High |
| E4 | Search Console Sitemaps | Live sitemap is 404 | Nothing to submit yet | After deploy, submit `/sitemap.xml`; inspect homepage and six services | High |
| E5 | DNS / hosting | `aitekmedia.com` redirects to `www` (observed, works) | `.net` is used for email; `www.aitekmedia.net` did not connect | Confirm `.com` is primary; redirect `.net` if you own it | Medium |
| E6 | Google Analytics 4 | No tag in this code | Whether the live site measures anything is unknown | Create or confirm property; track form and Cal.com bookings; link Search Console | High |
| E7 | PageSpeed Insights | Not run | LCP, INP, CLS unknown | Test homepage, one service, one blog, one case study on mobile and desktop after deploy | High |
| E8 | Rich Results Test and validator.schema.org | JSON-LD parsed only | Eligibility and warnings unknown | Test homepage, a service, a blog post, a case study | Medium |
| E9 | Google Business Profile | Address and phone in code | Listing and consistency unknown | Claim or verify; match name, address, phone, hours | High |
| E10 | Social debuggers | Logo used as share image | Preview rendering unknown | Check with LinkedIn and Facebook tools after B2 | Low |
| E11 | Production database | Not available | Blog and case study content, slugs, authors, images unverified | Review each published item | High |
| E12 | External images | Service visuals hot-linked from Unsplash; all loaded during the test | Availability and licence fit for your use | Consider hosting approved images yourself | Low |

---

## 2. Area 8: pricing verdict

**Requirement not satisfied (D9).**

| Service | Service-specific packages | What the page shows |
|---|---|---|
| SEO & AI Search | 0 of 3 | 4 web packages |
| PPC & Performance Marketing | 0 of 3 | 4 web packages |
| Social Media Marketing | 0 of 3 | 4 web packages |
| AI Video & Creative | 0 of 3 | 4 web packages |
| Website Design & Development | 4 relevant, not 3 | Landing Page, Business Website, E-commerce, Web/Mobile App |
| AI Marketing Automation | 0 of 3 | 4 web packages |

---

## 3. Six service pages checklist

### Summary

✅ acceptable · ⚠️ needs work · ❌ missing or failing

| Check | SEO & AI | PPC | Social | AI Video | Web | Automation |
|---|---|---|---|---|---|---|
| SEO title | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ⚠️ |
| Meta description | ⚠️ 166 | ⚠️ 167 | ✅ 154 | ✅ 153 | ✅ 147 | ⚠️ 164 |
| Canonical | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Exactly one H1 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| H1 readable as text (D4) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Search intent | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ⚠️ |
| Keyword targeting | ⚠️ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Unique content | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ⚠️ |
| Internal links | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ⚠️ |
| Descriptive alt text | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `Service` schema | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| FAQs (number) | ⚠️ 3 | ⚠️ 2 | ⚠️ 2 | ⚠️ 2 | ✅ 7 | ⚠️ 3 |
| Three relevant packages | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Words not shared by all six | 287 | 257 | 262 | 281 | 251 | 294 |

All paths are under `/services/`; data is in `lib/servicesData.ts`. Keyword suggestions below are **starting hypotheses**; no search volume research was done.

### 3.1 SEO & AI Search (`seo-ai-search`)
- **Title / description:** "SEO & AI Search | Aitekmedia"; 166-character hero text.
- **H1:** "Be discovered when customers search—and when they ask AI."
- **Intent and keywords:** Commercial intent only partly met. "SEO" appears 6 times and "AI Search" 5; "SEO agency/services in Pune" never.
- **Content:** Good pain points and five process steps; no scope, deliverables or reporting detail.
- **Links / images:** Add links to web development and relevant posts. Alt text generic.
- **FAQ ideas:** Cost; what an audit includes; difference between SEO, AEO and GEO; local SEO in Pune; reporting.

### 3.2 PPC & Performance Marketing (`performance-marketing`)
- **Title / description:** "PPC & Performance Marketing | Aitekmedia"; 167 characters.
- **H1:** "Turn paid traffic into measurable customer acquisition."
- **Intent and keywords:** "PPC" appears **0 times** in main content, "Performance Marketing" once, "Google Ads" 3 times. Target "PPC agency in Pune", "Google Ads management".
- **Content:** Resolve the duplicate `/services/marketing` first (D6).
- **Links / images:** Link to web development (landing pages) and AI video (ad creative). Alt text generic.
- **FAQ ideas:** Minimum ad budget; management fee vs ad spend; account ownership; time to first leads.

### 3.3 Social Media Marketing (`social-media`)
- **Title / description:** "Social Media Marketing | Aitekmedia"; 154 characters.
- **H1:** "Turn content into attention, engagement and demand."
- **Intent and keywords:** "Social Media" appears once. Target "social media marketing agency in Pune".
- **Content:** No sample work, posting volume or approval process.
- **Links / images:** Link to AI video and performance marketing. Alt text generic.
- **FAQ ideas:** Posts per month; who creates content; paid vs organic; contract length.

### 3.4 AI Video & Creative (`ai-video-creative`)
- **Title / description:** "AI Video & Creative | Aitekmedia"; 153 characters.
- **H1:** "Create more relevant creative without slowing production down."
- **Intent and keywords:** "AI Video" appears once. Target "AI video production Pune", "AI ad creative".
- **Content:** A video service page shows no AI-made video sample. Add real examples with `VideoObject` schema.
- **Links / images:** Link to social media and PPC. Alt text generic.
- **FAQ ideas:** Turnaround; usage rights (the badge says "Commercial Licensing" but nothing explains it); revisions; use of real people or voices.

### 3.5 Website Design & Development (`web-development`)
- **Title / description:** "Web Development | Aitekmedia"; 147 characters.
- **H1:** "We build high-performance websites for businesses to make more revenue."
- **Intent and keywords:** Neither "Website Design" nor "Web Development" appears in main content. Target "website design company in Pune".
- **Content:** Best FAQ set. Claims "India & UK" (confirm). Name differs from navigation.
- **Links / images:** Link to SEO and case studies of real sites. Alt text generic.
- **FAQ ideas:** Platforms used; maintenance and hosting; SEO migration on redesign.

### 3.6 AI Marketing Automation (`ai-marketing-automation`)
- **Title / description:** "AI Marketing Automation | Aitekmedia"; 164 characters.
- **H1:** "Make your marketing and sales systems work harder with less manual effort."
- **Intent and keywords:** "Marketing Automation" appears once. Target "marketing automation agency India", "n8n automation services", "CRM automation".
- **Content:** Strongest specifics (tools and CRMs). Add example workflows. Confirm "zero data loss" in the security FAQ.
- **Links / images:** Link to PPC (lead handling) and web development. Alt text generic.
- **FAQ ideas:** Cost and timeline; data privacy; what happens when automation fails; support.

---

## 4. Build and code quality (area 9)

**`npm run build` succeeded** (exit 0, 28 static pages generated) on the isolated copy, without environment variables.

| Type | Result |
|---|---|
| Build errors | None |
| Build warnings | Next.js guessed the workspace root because of a second lockfile (`C:\Users\harsh\package-lock.json`); expected in the original folder too. Set `turbopack.root`. |
| Build log messages | Blog fetch failed: `MONGODB_URI` not set (expected here) |
| Skipped by config | Type validation and linting |
| TypeScript (run separately) | 0 errors |
| ESLint (run separately) | **48 errors, 62 warnings** |

| ESLint rule | Level | Count |
|---|---|---|
| `@typescript-eslint/no-explicit-any` | Error | 42 |
| `react/no-unescaped-entities` | Error | 6 |
| `@typescript-eslint/no-unused-vars` | Warning | 44 |
| `@next/next/no-img-element` | Warning | 17 |
| `jsx-a11y/alt-text` | Warning | 1 |

---

## 5. Blog and case study summary (areas 5 and 6)

| Check | Blog | Case study |
|---|---|---|
| Dynamic title and description | ✅ (D16) | ⚠️ double brand (D17), ignores SEO fields (C3) |
| Canonical | ❌ B1 | ❌ B1 |
| Structured data | ❌ C2 | ❌ C2 |
| Author | ⚠️ D16 | Not applicable |
| Published / modified dates | Published only (C6) | Published, reset on edit (D18) |
| Sitemap | ❌ C1 | ❌ C1 |
| Indexability | ⚠️ D5, D7 | ⚠️ D7 |
| Headings | One template H1; editor allows extra H1s; listing jumps H1 → H3 | ⚠️ D17 |
| Images | Raw `<img>`, third-party placeholder fallback | Raw `<img>` |
| Internal links | Only "Back to Blog"; add related posts and services | Links to contact and listing; add the services used |

The homepage "View Case Study" button (`components/CaseStudiesSection.tsx`) opens the listing, not the featured study. **Priority Medium:** link to the real study or relabel.

**Homepage notes (area 3):** one H1; 16 H2s and 63 H3s, partly because `ProcessSection` renders its steps twice (desktop and mobile). The main keyword is well placed in the title, description, H1 and FAQ. Several H2s are slogans and could carry service terms. **Priority Low.**

---

## 6. Prioritised implementation roadmap

| Phase | Work | Findings | Visible change? |
|---|---|---|---|
| **0. Secure** (now) | ~~Authenticate APIs; real sessions~~ (done locally). Check the live site; deploy the fix; address remaining risks | E1, E2, D1 ✅, D2 ✅, D24 | No |
| **1. Indexing foundations** | H1 spaces; redirect duplicate; canonicals; dynamic sitemap; blog revalidation; 404 vs 500; static service pages | D4, D6, B1, C1, D5, D7, B4, D11, D13 | No |
| **2. Deploy** | Export indexed URLs, add redirects, deploy, submit sitemap, set up analytics | E3, D3, D14, E4, C8, E6 | Deploys the new site |
| **3. Schema** | Blog, case study, breadcrumb, local business; use case study SEO fields | C2, C3, C4, B9, B10 | No |
| **4. Service pages and pricing** | Three packages each; unique copy, titles, FAQs, links, alt text; check claims | D9, B5, B7, B8, B11, B12, D19 | Yes, needs approval |
| **5. Content fixes** | Real blog cards; authors; article styling; case study bugs; privacy and terms; social links | D8, D16, D12, D17, D18, C7, C9, D15 | Yes, needs approval |
| **6. Performance, accessibility, quality** | Hero visibility; images; server components; forms and keyboard; lint; headers | D10, B14, B17, B15, B16, D20, D22, B13, D23 | Minimal |
| **7. Measure** | PageSpeed, Rich Results, Business Profile, ongoing Search Console review | E7, E8, E9 | No |

---

## 7. Assumptions needing business-owner confirmation

1. `https://www.aitekmedia.com` is the primary domain, and `pratik@aitekmedia.net` is the correct public email despite the different domain.
2. The brand is written "Aitekmedia" (code also uses "Aitek Media", "Aitek Agency", "Thinqit Agency" and, live, "Aitek Media Agency").
3. Address, phone, opening hours (contact page says Monday–Friday, 8am–5pm) and service areas (Pune, India; UK?) are accurate.
4. Which six services are official, and whether `/services/technology-saas` should stay.
5. Names, prices, inclusions and billing basis (one-off or monthly) for the 18 packages; whether "Unlimited revisions" is intended.
6. Proof for "+240% conversion lift", "30+ launches", "24/7 response", "top VCs" and the response times.
7. Clients (Staybnb, Avinia, Switchsol and the ten logos) have approved their names, quotes and logos.
8. The featured fintech SEO case study is real and publishable.
9. Who authors blog posts, and whether author profiles may be shown.
10. Social profile URLs and Google Business Profile ownership.
11. Which analytics and consent approach to use.
12. Approval for the visible changes in phases 4 and 5.
