# Firebase Setup

Project `aitek-media-website` ("Aitek Media website"). Do these in the [Firebase console](https://console.firebase.google.com/). **Never paste a private key into chat.**

## 1. Web app configuration (public values)
1. Gear icon → **Project settings** → **General** → **Your apps** → your Web app. If there is none, add one (no Hosting needed).
2. Under **SDK setup and configuration** choose **Config**.
3. Create `.env.local` in the project folder (copy `.env.example`) and fill the `NEXT_PUBLIC_FIREBASE_*` lines.

## 2. Admin service account key (secret)
1. **Project settings** → **Service accounts** → **Generate new private key** → **Generate key**. A JSON file downloads.
2. From that file copy three values into `.env.local`:
   - `project_id` → `FIREBASE_PROJECT_ID`
   - `client_email` → `FIREBASE_CLIENT_EMAIL`
   - `private_key` → `FIREBASE_PRIVATE_KEY`, in double quotes, keeping the `\n` sequences exactly
3. **Delete the downloaded JSON file** (and empty the Recycle Bin). Do not put it in the project folder.

## 3. Firestore database and Authentication settings
First, under **Firestore Database**, create the `(default)` database in **production mode** if it does not exist.
The location cannot be changed later.

1. **Authentication** → **Settings** → **Authorized domains** → add `localhost` if missing. Add your Vercel domain before deployment.
2. In **Authentication** → **Settings**, look for **User actions** and turn off account creation if the option is offered.
   Firebase documents that this blocks end-user sign-up. The exact label, whether an Identity Platform upgrade is
   needed and whether it also blocks a first Google sign-in are not confirmed; they will be tested.
   Admin access does not depend on it: only an account listed in `admins` gets in.
3. **Authentication** → **Users**: confirm the administrator account exists. Do not create a second one.
4. **Email verification matters.** If an email-and-password account is unverified and the same Google address signs in, Firebase can remove the password sign-in. The setup script will report whether the address is verified and, if you agree, mark it verified.

## 4. Administrator authorization
In **Authentication** → **Sign-in method**, enable **Email/Password** and **Google**.
Put the administrator address in `.env.local` as `ADMIN_BOOTSTRAP_EMAIL`, then run:
```
npm run admin:create
```
It authorises that existing account and creates no users. If it reports the address is unverified and the address is
yours, run `npm run admin:create -- --verify-email`.

## 5. Firestore rules and indexes
Review `firestore.rules` and `firestore.indexes.json`, then publish them. This **replaces** the project's current
Firestore rules. The indexes file holds five composite indexes and no expiry (TTL) policy; that is kept separately
below because it needs billing.
```
npx firebase login
npx firebase deploy --only firestore:rules,firestore:indexes --project aitek-media-website
```

### Optional: automatic cleanup of rate limit counters
Not needed for the site to work: the code ignores expired counters, they just accumulate. Deleting them
automatically uses a Firestore TTL policy on `rateLimits.expiresAt` (recorded in `firestore.ttl.json`). Google
lists TTL deletes as a billed feature with no free allowance, so enable billing on the project first (Firebase
console → Usage and billing). Then either use **Firestore Database → Indexes → Time-to-live** in the console, or
(needs the `gcloud` CLI):
```
gcloud firestore fields ttls update expiresAt --collection-group=rateLimits --enable-ttl --project=aitek-media-website
```
This has not been run against the real project.

## 6. Copy the data (not used: this site starts fresh)
The decision is to start with an empty Firestore database and not import anything from MongoDB, so do **not** run
the commands below. They remain only for anyone who later needs to copy an old database. `MONGODB_URI` must then be
in `.env.local`; MongoDB is only read.
```
npm run migrate
npm run migrate -- --apply
```
The first command is a dry run. Check its counts before the second. Run it again just before switching.

## 7. Switch over
Set `AUTH_PROVIDER=firebase` and `DATA_BACKEND=firestore`, first locally (in `.env.local`), then on a Vercel preview, then
production. With both set, `MONGODB_URI`, `ADMIN_USER`, `ADMIN_PASS` and `ADMIN_SESSION_SECRET` are not needed for the
admin panel, and the MongoDB code is never loaded. (`ADMIN_SESSION_SECRET` is still worth setting: it keys the hash used
for rate limiting. Without it a fixed fallback is used.) The code defaults stay `mongodb`/`password` so a deployment
that has not set these variables behaves as before.
To go back, remove both. Anything saved in Firestore in the meantime is not copied back to MongoDB.

## Local development with the emulators
Needs Java. No real project is used.
```
npm install
npm run test:emulator
```

## Node.js version
The project now needs **Node.js 22.12 or later** (`sanitize-html`; the current `firebase-admin` needs 22). Check
**Vercel → Project → Settings → Build and Deployment → Node.js Version**.

## For Vercel later
Add the same variables under **Project → Settings → Environment Variables**, marking secrets as sensitive. The `NEXT_PUBLIC_*` values are
built into the site, so redeploy after changing them. Never set the emulator variables on Vercel. Nothing is deployed yet.
