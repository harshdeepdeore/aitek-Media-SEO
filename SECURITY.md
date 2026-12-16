# Security notes: admin sign-in, sessions and contact form

Current implementation (MongoDB). The planned Firebase design is in [FIREBASE_SECURITY.md](FIREBASE_SECURITY.md).

## Sign-in limits

| Rule | Limit | Window |
|---|---|---|
| One address | 5 failed attempts | 15 minutes |
| All addresses together | 50 failed attempts | 15 minutes |

- Attempts are counted before the password is checked, so parallel requests cannot get past the limit.
- A locked-out caller is refused even with the right password. Refused attempts do not extend the lockout.
- A successful sign-in clears that address's count.
- Wrong username and wrong password give the same message.
- If the counters cannot be read, sign-in is **refused**.

## Contact form

| Field | Required | Maximum length |
|---|---|---|
| name | yes | 100 |
| email | yes, must look like an address | 254 |
| subject | no | 150 |
| message | yes | 5000 |

The API accepts only `application/json`, rejects unknown fields, wrong types, control characters and oversized
bodies. Limits: 5 enquiries per address in 10 minutes, and 60 in total per hour. If the counters cannot be
read, enquiries are **accepted** so that real messages are not lost.

## Storage

Counters are in the `ratelimits` collection of the existing MongoDB database, shared by all serverless
instances. A TTL index removes old ones. Addresses are stored only as keyed hashes.

Needs `MONGODB_URI`, MongoDB 4.2 or later, and a database user allowed to create indexes.
**Admin sign-in does not work without the database**, including in local development.

To end a lockout early, delete the matching document from `ratelimits` (`login:everyone`, or the
`login:client:...` entries).

## Sessions

- A signed (HMAC-SHA256) cookie: HttpOnly, SameSite=Strict, Secure in production, 8 hours.
- **Log out** in the admin header removes the cookie from that browser.
- **To end every session at once**, change `ADMIN_SESSION_SECRET` and redeploy or restart.

## Remaining limitations

1. **One session cannot be revoked.** A copy of a cookie keeps working until it expires, even after logout.
2. **Changing `ADMIN_PASS` does not end existing sessions.** Rotate `ADMIN_SESSION_SECRET` as well.
3. **MongoDB queries were verified on a local MongoDB 6.0.26** (16 December 2026), not on the hosted database, so
   the hosted user’s permissions (including creating the TTL index) are unconfirmed.
4. **The shared limits can be abused.** Someone using many addresses can block sign-in, or the contact form,
   for one window.
5. **Addresses are read from `x-real-ip` / `x-forwarded-for`.** Vercel sets these. On another host they could be
   forged, leaving only the shared limits. Callers with many addresses (including IPv6) can also avoid the
   per-address limit.
6. **One shared admin password, no second factor, no audit log.**
7. **Enquiries fail if the database cannot be reached**, without an email being sent. This is unchanged.
8. **`lib/actions/createLead.ts`** is an unused server action without these checks. It is not in the build now,
   but would be if `components/ContactForm.tsx` were used again.
9. No CAPTCHA.

## Individual session revocation (investigated, not implemented)

The cookie carries no session identifier, so the server has nothing to block. Options:

| Option | What it needs |
|---|---|
| Add a session ID and keep a blocked list in MongoDB | A database read on every admin request. The check would live in the route and action guards. Needs testing against a real database |
| Add a session version to the signed payload | One stored number; ends all sessions, which secret rotation already does |
| Firebase session cookies | Built-in revocation per user; part of the approved Firebase plan |

Recommendation: do not build a separate store now; take revocation from the Firebase migration.

## Tests

`npm test` covers the limit rules, session expiry, secret rotation, invalid cookies and input validation.

## Firebase mode (`AUTH_PROVIDER=firebase`, not yet live)

- Email/password and Google sign-in. Only a verified account with `admins/{uid}` `active: true` and `role: admin`
  gets a session. The sign-in must be less than 5 minutes old.
- Session cookie: HttpOnly, Secure in production, SameSite=Strict, 8 hours. Every check verifies revocation and reads
  the admin record again.
- Logout revokes all of that user's sessions. This removes the copied-cookie limitation above.
- The username and password login is refused in this mode.
- Password guessing is throttled by Firebase. This site additionally limits session requests to 5 failures per address
  in 15 minutes.
- Firestore rules deny all browser access; the server uses the Admin SDK, which bypasses them.
- Emulator addresses are refused unless the project ID starts with `demo-`.
