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
Firestore rules. The indexes file also sets an expiry (TTL) policy for `rateLimits`; this has not been tried against
the real project and may require billing to be enabled.
```
npx firebase login
npx firebase deploy --only firestore --project aitek-media-website
```

## 6. Copy the data
`MONGODB_URI` must be in `.env.local`. MongoDB is only read.
```
npm run migrate
npm run migrate -- --apply
```
The first command is a dry run. Check its counts before the second. Run it again just before switching.

## 7. Switch over
Set `AUTH_PROVIDER=firebase` and `DATA_BACKEND=firestore`, first locally, then on a Vercel preview, then production.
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
