# Vercel Preview checklist (Firebase mode)

Prepared 16 December 2026 for branch `fix/homepage-seo` at commit `eff7917`. Nothing in Vercel has been changed.
The code defaults stay `DATA_BACKEND=mongodb` and `AUTH_PROVIDER=password`; Firebase is used only where both
variables are set explicitly.

## 0. Keep production untouched
- A Vercel **Preview** variable is separate from a **Production** one, but Node.js version, build and install
  settings are **project-wide**. The safest route is a **new, separate Vercel project** connected to the same
  repository and branch, with its own variables and no custom domain. Do not attach `www.aitekmedia.com` to it.
- If the existing project is used instead, add every variable below for the **Preview** environment only, and
  never for Production.
- Pushing the branch may already have started a preview build in the existing project. That build runs in the old
  MongoDB mode with whatever Preview variables exist there.
- Preview URLs are normally behind Vercel Deployment Protection (Vercel login). Leave it on.

## 1. Environment variables

### Required (Preview)
| Variable | Notes |
|---|---|
| `DATA_BACKEND` | `firestore` |
| `AUTH_PROVIDER` | `firebase` |
| `FIREBASE_PROJECT_ID` | `aitek-media-website`. Must equal the public one below |
| `FIREBASE_CLIENT_EMAIL` | From the service account key |
| `FIREBASE_PRIVATE_KEY` | **Mark Sensitive.** Paste as in the key file (the `\n` form, with or without quotes, or real line breaks) |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Public by design; read at **build time** |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Read at build time |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Read at build time |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Read at build time |

Changing a `NEXT_PUBLIC_*` value needs a new build, not just a restart.

### Strongly recommended
| Variable | Why |
|---|---|
| `ADMIN_SESSION_SECRET` | A random string of 32+ characters. In Firebase mode it only keys the hash behind rate limiting; without it a fixed fallback is used. Mark Sensitive |

### Needed for specific features (see section 4)
| Variable | Feature |
|---|---|
| `SMTP_HOST`, `SMTP_PORT` (465), `SMTP_USER`, `SMTP_PASS`, `ADMIN_EMAIL` | Enquiry emails |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_API_KEY`, `NEXT_PUBLIC_CLOUDINARY_SIGNED_PRESET`, `CLOUDINARY_API_SECRET` | Image uploads and Cloudinary images |
| `GOOGLE_GEMINI_API_KEY` | AI blog helper |

### Optional
`NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`: read but not needed for sign-in.

### Never set on Vercel
| Variable | Why |
|---|---|
| `FIRESTORE_EMULATOR_HOST`, `FIREBASE_AUTH_EMULATOR_HOST`, `NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST` | The server refuses emulator hosts with a real project and would stop working |
| `ADMIN_BOOTSTRAP_EMAIL` | Only used by `npm run admin:create` on your computer |

### Legacy (leave unset in the Firebase preview)
`MONGODB_URI`, `ADMIN_USER`, `ADMIN_PASS` (old MongoDB and password login), and
`NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` (the old unsigned preset; the upload route only compares against it to refuse reusing it).
`NODE_ENV` is set by Vercel.

## 2. Nothing secret reaches the browser
- The only `NEXT_PUBLIC_*` variables the code reads are the Firebase web config (public by design) and the three
  Cloudinary values (cloud name, API key and preset name; the secret is separate and server-only).
- All other variables are read only in server code.
- Scan of the built browser files (47 files in `.next/static`) for the private key, service account email,
  administrator email and the names `CLOUDINARY_API_SECRET`, `SMTP_PASS`, `ADMIN_SESSION_SECRET`,
  `GOOGLE_GEMINI_API_KEY`, `MONGODB_URI`, `FIREBASE_PRIVATE_KEY` and `firebase-admin`: **no matches**. Only the public web API key appears, as expected.
- Mark `FIREBASE_PRIVATE_KEY`, `SMTP_PASS`, `CLOUDINARY_API_SECRET`, `GOOGLE_GEMINI_API_KEY` and
  `ADMIN_SESSION_SECRET` as **Sensitive** in Vercel.

## 3. Node.js and build
- Required: **Node.js 22.12 or later** (`sanitize-html` needs 22.12; `firebase-admin` needs 22). Next.js 15.5 itself accepts 18.18+.
- `package.json` has no `engines` field and the repository has no `.nvmrc` or `vercel.json`, so Vercel uses the
  **project setting**. Check it under Project → Settings → Build and Deployment → Node.js Version. Node 20 is being
  retired by Vercel (announced for 1 October 2026), so an old project may be on a version that fails.
- Suggested, not applied: add `"engines": { "node": "22.x" }` to `package.json`. It takes effect for this branch only
  and avoids changing the setting of a shared project. This is a code change and needs your approval.
- Risks to watch on the first build: `firebase-tools` (a dev dependency) is large and has optional native pieces;
  the middleware runs on the Node.js runtime (`runtime: "nodejs"`), which Next 15.5 supports. Neither has been tried on Vercel.
- The build ignores TypeScript and lint errors by configuration, so run `npx tsc --noEmit` yourself (it passes).

## 4. What fails without SMTP, Cloudinary or Gemini
| Missing | What happens |
|---|---|
| SMTP (`SMTP_*`, `ADMIN_EMAIL`) | An enquiry is **saved in Firestore** (emailStatus `failed`) but the contact page shows the visitor "Failed to send email" and no notification is sent. Tested on the real project |
| Cloudinary | Signing uploads returns 503 "Image uploads are not configured", so the cover image uploader and direct uploads fail. Pasting an external image URL is still possible. The signed preset must also pass the app's checks (restricted formats, no overwrite) |
| Gemini | The AI title, outline and SEO helpers return "Gemini API Key is missing." Everything else is unaffected |

## 5. Firebase console steps for the preview address
- **Authentication → Settings → Authorized domains:** add the exact preview host. Needed for the **Google** sign-in
  popup; email and password sign-in does not depend on it. Each preview deployment has its own address, and
  wildcards are not confirmed to work, so use one stable branch address (Vercel keeps an alias for the branch).
- If the web API key has **HTTP referrer restrictions** (Google Cloud console → APIs & Services → Credentials), add the
  preview host there too.
- The session endpoint accepts requests only from the same host, so no extra setting is needed for it.

## 6. Hard-coded values in the admin panel (not from the database)
Only lead counts, recent leads, the lead pipeline and active campaigns come from Firestore. The rest is fixed text
from the original code. The dashboard says "Live performance data from database" and "Updated just now", which is not true for these.

| Where | Hard-coded content |
|---|---|
| `lib/actions/getDashboardData.ts` | Qualified Opportunities **68**, Campaign ROI **3.9x**, Client Retention **96%**; the change figures on all four cards (+18.4%, +9.2%, +0.6x, +2.1%, all "up"); the "Last 90 days", "Pipeline velocity" and "Median across campaigns" notes |
| `lib/actions/getDashboardData.ts` (error fallback) | Zeroes, plus Client Retention **100%**, if the database cannot be read |
| `app/admin/page.tsx` `TASKS` | Four sample tasks naming clients and teams (Remedy Wellness, Growth Ops, Atlas Cloud) |
| `app/admin/page.tsx` `TOP_PAGES` | Three sample pages with views and conversion rates (18.4k / 6.1%, 12.9k / 8.4%, 9.7k / 5.2%), e.g. `/case-studies/harbor-finance` |
| `app/admin/page.tsx` | Headings "Agency Pulse", "Revenue Momentum", "Revenue drivers", "Updated just now" |
| `app/admin/analytics`, `clients`, `inbox`, `settings` | Placeholder pages with no data |

These were not changed. They should be replaced with real data or removed before the panel is relied on.

## 7. After the first preview build
1. Sign in with the existing administrator (password or Google) and sign out again.
2. Confirm `/admin` redirects to login when signed out.
3. Create and delete a test blog and a test lead, then confirm Firestore has no leftover test records.
4. Check the deployment logs for Firestore index errors (none expected: the five indexes are deployed).
5. Leave production, the domain and the old project untouched until this has been reviewed.
