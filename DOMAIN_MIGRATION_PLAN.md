# Domain Migration Plan (proposal, nothing changed)

Goal: serve the redesign at `https://www.aitekmedia.com`, which the redesign already names as canonical.

## 1. Old site inventory (public pages, 13 December 2026)

| URL | Status | Title | Meta description | On the redesign |
|---|---|---|---|---|
| `/` | 200 | Aitek Media Agency | Premium digital solutions. | Exists |
| `/blogs` | 200 | Aitek Media Agency | Premium digital solutions. | Exists |
| `/case-studies` | 200 | Case Studies \| Aitek Media Agency | Explore how we have helped ambitious brands scale... | Exists |
| `/contact` | 200 | Aitek Media Agency | Premium digital solutions. | Exists |
| `/services/web-development` | 200 | Aitek Media Agency | Premium digital solutions. | Exists |
| `/blogs/trump-2024-what-s-next-for-the-gop` | 200 | Trump 2024: What's Next for the GOP? | political commentary | **Would 404** |
| `/case-studies/from-complexity-to-clarity-how-a-strategic-demo-increased-product-type-adoption-by-40` | 200 | OptiServe Solutions demo, "40%" | yes | **Would 404** |
| `/case-studies/staybnb-building-digital-independence-for-a-dubai-rental-property-brand` | 200 | Staybnb | yes | **Would 404** |
| `/case-studies/strategic-foresight-unleashed-where-ai-analytics-outperformed-human-intuition-in-market-prediction` | 200 | InnovateX Global, AI analytics | yes | **Would 404** |

- No canonical tags, no `sitemap.xml`, no `robots.txt`; `/about` and `/services` are 404.
- Redirects: HTTP goes to HTTPS, and `aitekmedia.com` goes to `www.aitekmedia.com` (308). Keep both.
- The database is new, so the last four pages disappear unless their content is re-entered.
- Search Console may show further indexed addresses that no link leads to. Export it before the switch.

## 2. Decisions needed

| Page | Recommendation |
|---|---|
| Political blog post | Do not carry over; it is unrelated to the business. Let it return 410 or 404 |
| OptiServe and InnovateX case studies | Confirm they are real client work. They read like sample text; do not republish unless you can support them |
| Staybnb case study | If real and approved by the client, re-enter it with the **same slug** |
| Old homepage claim "3X more revenue within 3 months" | Not carried over |

For anything re-entered, keeping the same slug keeps the address. For dropped pages, redirect only where a closely related page exists (a case study to `/case-studies`).

## 3. Steps at launch

1. Finish and approve the Firebase version; deploy it to the `aitek-media-seo` project.
2. Re-enter approved content through the admin panel.
3. Add redirects for any dropped or renamed addresses.
4. In Vercel, remove `aitekmedia.com` and `www.aitekmedia.com` from the old project and add them to `aitek-media-seo`; keep the apex-to-www redirect.
5. Check every URL above, then submit `/sitemap.xml` in Search Console and watch the Pages report.
6. Keep the old project (without the domain) until you approve removing it, so the domain can be moved back.

## 4. Before launch (code, not yet done)

- Put the site address in one setting instead of repeating it across files.
- Send `noindex` on `*.vercel.app` addresses so they are not indexed alongside the real domain.
- Add the Vercel and production domains to Firebase authorized domains.
