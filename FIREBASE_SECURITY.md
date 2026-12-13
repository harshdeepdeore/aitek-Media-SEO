# Firebase Security Design (proposed, not yet implemented)

## Sign-in and session

1. The browser signs in with the Firebase Web SDK (email and password, or Google popup), keeping nothing in browser storage.
2. It sends the ID token to `POST /api/auth/session`, which accepts same-origin requests only.
3. The server verifies the token (including revocation), requires a sign-in within the last 5 minutes and a verified email, and checks `admins/{uid}` has `active: true`.
4. It issues a Firebase session cookie: `HttpOnly`, `Secure` in production, `SameSite=Strict`, 8 hours.
5. Every protected page, API route and server action verifies the cookie with revocation checking **and** reads `admins/{uid}` again.
6. Logout clears the cookie and revokes the user's refresh tokens, which ends all their sessions.

An account existing in Firebase Authentication grants nothing. No role or admin flag from the browser is trusted. No admin address is written into browser code. Public registration is never offered; turn off "Enable create (sign-up)" in the console as well.

Anonymous requests get 401 (pages redirect to login); signed-in users who are not admins get 403.

## Firestore rules

All access goes through the server, so the browser is denied everything:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

**The Admin SDK bypasses these rules.** They protect against direct browser access only; server authorization is what protects the data.

## Server protections

- Validate every input on the server; accept only known fields.
- Sanitise blog and case study HTML before saving.
- Rate limit sign-in, session creation and the contact form.
- Return generic error messages; log details on the server without customer data.
- Record admin changes in `auditLogs`.

## Credentials

- The Admin service account key lives only in `.env.local` locally and in Vercel's encrypted settings. It never goes into Git, browser code or chat.
- If a key is exposed, delete it in Google Cloud and create a new one.
- The Web SDK configuration is public by design; access control does not depend on hiding it.

## Kept from the current system

Signed Cloudinary uploads with preset checking, escaped enquiry emails and per-route authorization stay. The present username-and-password login remains until the Firebase login is verified.
