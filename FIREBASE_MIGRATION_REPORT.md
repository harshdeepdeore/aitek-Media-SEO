# Firebase Migration Report

**Status (13 December 2026): Phase 1 audit and design complete. Nothing is implemented yet.**
No Firebase packages are installed, no application code has changed and nothing has been tested against Firebase.

## 1. Project baseline

| Item | Value |
|---|---|
| Framework | Next.js 15.5.28 (App Router), React 19.1, TypeScript (strict), Tailwind CSS 4 |
| Node (local) | 24.18.0 |
| Branch | `fix/homepage-seo`, 4 local commits not pushed |
| Database | MongoDB through Mongoose 9 (`lib/db.ts`, `models/`) |
| Media | Cloudinary, signed uploads |
| Email | Nodemailer over SMTP (`lib/mail.ts`) |
| Other services | Cal.com booking, Google Gemini (admin AI drafting) |
| Automated tests in the repository | **None.** Earlier security tests were temporary scripts outside the repository. |
| Build settings | `next.config.ts` ignores TypeScript and ESLint errors during builds |

Commits that must be preserved: `f7dbb08` (admin session security), `93156e0` (upload security), `894654a` (six service pages), `a3ddcda` (duplicate-page redirect, email escaping).

## 2. Feature inventory

| Feature | Current implementation | Current data | Firebase replacement | Must preserve |
|---|---|---|---|---|
| Contact form | `POST /api/contact`: save lead, then send email | `Lead` | Server writes `leads` | Fields, messages, email, package preselection |
| `createLead` action | Used only by `ContactForm.tsx`, which no page imports | `Lead` | Point at the same lead service | Behaviour |
| Lead management | `/admin/leads`, `GET/PATCH/DELETE /api/admin/leads` | `Lead` | `leads` | Statuses new, contacted, closed; search; delete |
| Dashboard | `/admin`, `getDashboardData()`: recent 5 leads, total, leads by status, 3 active campaigns | `Lead`, `Campaign` | `leads`, `campaigns`, count queries | Layout and figures |
| Blogs | Admin list, create, edit, delete; public list and detail; `/api/blogs*` | `Blog` | `blogs` | Same address after a title edit |
| Case studies | Admin list, create, edit, delete; public pages; public APIs | `CaseStudy` (embeds results and testimonials) | `caseStudies` | Draft and published; embedded lists |
| Video testimonials | `/admin/video-testimonials`; public published-only API | `VideoTestimonial` | `videoTestimonials` | Order, draft and published |
| Campaigns | Create form only (`/admin/campaigns/new`), shown on dashboard | `Campaign` | `campaigns` | Create and display |
| Admin login | Username and password from env; signed 8-hour cookie | none | Firebase Auth and session cookies | Protection on every page, API and action |
| Authorization | `lib/auth/guard.ts` on 17 handlers, the upload signer and server actions; `middleware.ts` | none | Same guard functions, Firebase inside | 401 for anonymous requests |
| Image uploads | Cloudinary signed uploads | none | **Unchanged** | All of it |
| Email | SMTP | none | **Unchanged** | All of it |
| Six service pages and pricing | `lib/service-pricing.ts`, `lib/service-pages.ts` | none (code) | **Unchanged** | All of it |
| AI drafting | Gemini server actions | none | **Unchanged** | Authorization check |

### Admin sections that are placeholders

`/admin/analytics`, `/admin/campaigns`, `/admin/clients`, `/admin/inbox` and `/admin/settings` show explanatory text only. There is no client, inbox, settings or analytics data to migrate.

### Gaps found

- There is **no logout button**. `logoutAction` exists but nothing calls it.
- The dashboard shows **hard-coded figures that are not real**: "68" qualified opportunities, "3.9x" ROI, "96%" retention, percentage changes, the task list, top pages and source mix. Left as they are unless you ask.
- The admin sidebar has no link to Blogs or Video Testimonials.
- Admin lists load every record (no pagination).
- Blog and case study HTML is shown without sanitising.
- Login and the contact form have no rate limiting.
- The footer newsletter form stores nothing.

## 3. Database touchpoints to replace

`connectDB()` and the models are used in: the four public blog and case study pages; `app/api/blogs/**`; `app/api/case-studies/**`; `app/api/admin/case-studies/**`; `app/api/admin/leads`; `app/api/admin/video-testimonials/**`; `app/api/video-testimonials`; `app/api/contact`; `lib/actions/createCampaign.ts`, `createLead.ts` and `getDashboardData.ts`.

## 4. Recommended implementation approach

1. Add a data layer (`lib/data/*`) with one function per operation, returning the same shapes as today (`_id`, ISO dates), so screens do not change.
2. Implement it twice, MongoDB (existing code, moved) and Firestore, chosen by a server setting `DATA_BACKEND`. This keeps MongoDB and allows going back.
3. Replace the inside of `lib/auth/guard.ts` with Firebase session verification, so every protected route keeps its existing check.
4. Run middleware on the Node.js runtime so it can verify Firebase sessions, with the guards as the second layer.
5. Test with the Firebase Local Emulator Suite, then once against the real project.
6. Remove MongoDB code only after your approval.

## 5. Ambiguities that need your decision

| # | Question | Recommendation |
|---|---|---|
| 1 | Should services and pricing move into Firestore? No admin screen edits them. | Keep them in code, where the approved values are versioned |
| 2 | "Client management", "website settings" and "analytics" have no current functionality. Build new features? | No; this would be new scope |
| 3 | Campaigns can only be created. Add edit and delete? | Only if you need it |
| 4 | Keep MongoDB switchable during testing (`DATA_BACKEND`)? | Yes |
| 5 | Pagination needs a "Load more" control in the admin lists. Acceptable small UI change? | Yes |
| 6 | A logout button must be added to the admin sidebar. Acceptable? | Yes |
| 7 | May I install `firebase` and `firebase-admin`, plus `firebase-tools` as a development tool for the emulators (it downloads emulator files and needs Java; Java 24 is installed)? | Yes |

## 6. Testing results

Nothing has been tested for Firebase. This section will record each test and whether it ran against the emulator or the real project.

## 7. Remaining limitations

To be completed after implementation.
