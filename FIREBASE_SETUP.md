# Firebase Setup

Project `aitek-media-website` ("Aitek Media website"). Do these in the [Firebase console](https://console.firebase.google.com/). **Never paste a private key into chat.**

## 1. Web app configuration (public values)
1. Gear icon → **Project settings** → **General** → **Your apps** → your Web app.
2. Under **SDK setup and configuration** choose **Config**.
3. Create `.env.local` in the project folder (copy `.env.example`) and fill the `NEXT_PUBLIC_FIREBASE_*` lines.

## 2. Admin service account key (secret)
1. **Project settings** → **Service accounts** → **Generate new private key** → **Generate key**. A JSON file downloads.
2. From that file copy three values into `.env.local`:
   - `project_id` → `FIREBASE_PROJECT_ID`
   - `client_email` → `FIREBASE_CLIENT_EMAIL`
   - `private_key` → `FIREBASE_PRIVATE_KEY`, in double quotes, keeping the `\n` sequences exactly
3. **Delete the downloaded JSON file** (and empty the Recycle Bin). Do not put it in the project folder.

## 3. Authentication settings
1. **Authentication** → **Settings** → **Authorized domains** → add `localhost` if missing. Add your Vercel domain before deployment.
2. In **Authentication** → **Settings**, look for **User actions** and turn off account creation if the option is offered.
   Firebase documents that this blocks end-user sign-up. The exact label, whether an Identity Platform upgrade is
   needed and whether it also blocks a first Google sign-in are not confirmed; they will be tested.
   Admin access does not depend on it: only an account listed in `admins` gets in.
3. **Authentication** → **Users**: confirm the administrator account exists. Do not create a second one.
4. **Email verification matters.** If an email-and-password account is unverified and the same Google address signs in, Firebase can remove the password sign-in. The setup script will report whether the address is verified and, if you agree, mark it verified.

## 4. Administrator authorization
Put the administrator address in `.env.local` as `ADMIN_BOOTSTRAP_EMAIL`. A one-time script (to be written) finds that existing account and creates `admins/{uid}`. It creates no users.

## 5. Firestore rules and indexes
These will be provided as `firestore.rules` and `firestore.indexes.json` for you to publish after review. Until then, leave the database in production mode (locked).

## Local development
```
npm install
npm run dev
```
Emulator instructions will be added with the implementation.

## Node.js version
The project now needs **Node.js 22.12 or later** (`sanitize-html`; the current `firebase-admin` needs 22). Check
**Vercel → Project → Settings → Build and Deployment → Node.js Version**.

## For Vercel later
Add the same variables under **Project → Settings → Environment Variables**, marking secrets as sensitive. Nothing is deployed yet.
