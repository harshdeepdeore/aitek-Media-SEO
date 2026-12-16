# Firestore Database Schema (proposed, not yet implemented)

Database `(default)` in project `aitek-media-website`. All reads and writes happen on the server with the Admin SDK.
No sample records will be created.

Conventions: every document has `createdAt` and `updatedAt` (Firestore `Timestamp`, set by the server). APIs return them as ISO strings and return the document ID as `_id`, so existing screens keep working.

## Collections

### `admins/{uid}` — who may use the admin panel
| Field | Type | Required | Notes |
|---|---|---|---|
| email | string | yes | For display and audit; authorization uses the UID |
| role | string | yes | `admin` |
| active | boolean | yes | `false` removes access immediately |
| createdAt, updatedAt | timestamp | yes | |

Created only by the bootstrap script or the Firebase console. No web route can write it.

### `leads/{submissionId}` — enquiries (there is no separate "contacts" collection)
| Field | Type | Required | Validation |
|---|---|---|---|
| name | string | yes | 1–120 |
| email | string | yes | email format, up to 254 |
| subject | string | no | up to 200; default `General Inquiry` |
| message | string | yes | 1–5000 |
| status | string | yes | `new`, `contacted`, `closed` |
| source | string | yes | `contact_form`, `server_action` |
| emailStatus | string | yes | `pending`, `sent`, `failed` |
| createdAt, updatedAt | timestamp | yes | |

**No duplicates:** the form sends a random submission ID that becomes the document ID; a repeat of the same submission is not stored or emailed twice.

### `blogs/{slug}`
| Field | Type | Required | Validation |
|---|---|---|---|
| slug | string | yes | equals the ID; never changes |
| title | string | yes | 1–200 |
| content | string (HTML) | yes | sanitised; under 900 KB (Firestore's document limit is 1 MiB) |
| coverImage | string | no | URL |
| author | string | yes | up to 120 |
| metaTitle, metaDescription | string | no | up to 200 / 320 |
| keywords | array of string | no | up to 20 |
| createdAt, updatedAt | timestamp | yes | `createdAt` may be chosen in the editor, as today |

### `caseStudies/{slug}`
| Field | Type | Required | Validation |
|---|---|---|---|
| slug, title, clientName, excerpt, challenge, content, coverImage | string | yes | cover image may not be a new SVG address |
| status | string | yes | `draft`, `published` |
| featured | boolean | yes | |
| industry, solution, websiteUrl, metaTitle, metaDescription, schemaMarkup | string | no | |
| servicesProvided, keywords, galleryImages | array of string | no | |
| results | array of `{label, value}` | no | |
| testimonials | array of `{quote, authorName, authorRole?, authorCompany?, authorImage?, rating?}` | no | rating 1–5 |
| publishedAt | timestamp | no | set when first published and then kept |
| createdAt, updatedAt | timestamp | yes | |

The admin screens have no field for editing a slug, so using it as the ID guarantees unique addresses.

### `videoTestimonials/{autoId}`
| Field | Type | Required |
|---|---|---|
| clientName, companyName, shortDescription (up to 120), youtubeUrl, videoId | string | yes |
| status | `draft` or `published` | yes |
| order | number | yes |
| createdAt, updatedAt | timestamp | yes |

### `campaigns/{autoId}`
`name`, `metric`, `lift`, `budget` (strings), `active` (boolean), `createdAt`, `updatedAt`.

### `auditLogs/{autoId}` — written by the server, never edited
`actorUid`, `actorEmail`, `action` (`create`, `update`, `delete`, `login`, `logout`), `collection`, `documentId`, `at`. No record contents or customer details.

### `rateLimits/{hashedKey}`
`count`, `windowStart`, `expiresAt`. An optional Firestore TTL policy on `expiresAt` (see `FIREBASE_SETUP.md`; needs billing, not deployed by default) removes old entries; without it they stay but are ignored. The key is a hash, so no raw IP address is stored.

## Not created

| Proposed collection | Reason |
|---|---|
| `services`, `pricing_packages` | Service content and approved prices live in code; no admin screen edits them |
| `contacts` | Same thing as `leads` |
| `clients`, `site_settings` | No such functionality exists |
| `testimonials` | Video testimonials have their own collection; written ones belong to a case study |

## Indexes (composite)

| Collection | Fields | Query |
|---|---|---|
| caseStudies | status asc, publishedAt desc | public list page |
| caseStudies | status asc, featured desc, publishedAt desc | public API |
| videoTestimonials | status asc, order asc, createdAt desc | public videos |
| videoTestimonials | order asc, createdAt desc | admin list |
| campaigns | active asc, createdAt desc | dashboard |

Lists ordered by one field (`leads`, `blogs`, all case studies) use automatic indexes. Dashboard totals use count queries. Admin lists are paginated 25 at a time with a cursor.
