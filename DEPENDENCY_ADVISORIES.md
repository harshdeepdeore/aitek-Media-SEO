# Dependency advisories, 13 December 2026

IDs are GitHub advisory IDs: https://github.com/advisories/<ID>

## Current state

| Audit | Result |
|---|---|
| `npm audit --omit=dev` (production) | 3 high, 0 critical. All one issue: Zod |
| `npm audit` (including development tools) | 11: 2 moderate, 8 high, 1 critical |

Production history: 22 (2 critical) before the first updates, 5 after them, 3 after the PostCSS override.
The full analysis of the original 22 is in this file as of commit `49e3b3a`.

## Fixed: PostCSS

`next@15.5.29` pins `postcss@8.4.31`. A scoped override in `package.json` replaces it:

```json
"overrides": { "next": { "postcss": "^8.5.23" } }
```

It resolves to `postcss@8.5.35`, the version Tailwind already used. This clears GHSA-qx2v-qp2m-jg93,
GHSA-6g55-p6wh-862q, GHSA-fxqj-rqcc-2cmp, GHSA-r28c-9q8g-f849 and the `next` entry that depended on them.

Verified: `npm ls` is clean, the production build passes, and the generated CSS files are byte-identical
to those built before the change.

The override goes beyond the version Next.js declares. Recheck it on every Next.js update, and remove it
once Next.js depends on a patched PostCSS itself. npm did not apply it to the existing lock file until
the `node_modules/next/node_modules/postcss` entry was removed.

## Unresolved: Zod (3 high entries)

`next-cloudinary@6.17.5` → `@cloudinary-util/url-loader@5.10.4` → `zod@3.25.76`

GHSA-mrhx-c7xc-m3w5: memory exhaustion while validating oversized constrained collections.
Fixed only in Zod 4.6.6 or later. npm counts the two parent packages as well, giving three entries.

Options tested on 13 December 2026. None was applied:

| Option | Result |
|---|---|
| `next-cloudinary@7.1.1` | Not installed. Its peer dependencies require Next.js 16 (and Node 22 or later) |
| Newer `next-cloudinary@6.x` (up to 6.19.3) | Not installed. Still depends on `url-loader@5.10.4`, so Zod stays at 3 |
| Override Zod to 4.6.7 | URLs, widget options and rendered components matched, but `tsc --noEmit` fails: `CldImage` loses prop types such as `format`, with errors in both admin case study pages. The build would hide this because it skips type checks |
| Override `url-loader` to 5.11.0 (no Zod) | Release is deprecated, `CldImage` threw a missing `width` error on a normal render, and image flags are no longer validated |
| Override `url-loader` to 6.x | Not tried. It forces a new major version under `next-cloudinary@6` |

### Rechecked 16 December 2026

No Zod 3 patch exists (latest 3.25.76), and every `next-cloudinary` 6.x release up to 6.19.3 pins
`url-loader@5.10.4`. An override to `url-loader@6.3.2` (no Zod) was tried in a throwaway copy: 0 production findings,
`tsc` and the build passed, image URLs and the `fill` rendering this project uses were identical, but `CldImage`
with `width` and `height` threw a missing `width` error and invalid image flags were passed into URLs. Not applied.

### Remaining risk

Assessed as low, from reading the code rather than from an exploit test:

- The only runtime parsing found in `url-loader@5.10.4` is `flagsEnum.safeParse` on one image flag at a time.
- This project passes no `flags` to `CldImage` or `getCldImageUrl`.
- No other package in the project imports Zod.

Do not pass visitor-controlled option objects to the Cloudinary helpers. Revisit when the project moves to
Next.js 16 (then `next-cloudinary@7`), or if a patched Zod 3 release appears.

## Development tools only

These are not installed with `--omit=dev`. They come with linting and type tooling, and are not fixed yet.
`npm audit fix` without `--force` has not been tried.

| Package | Installed | Severity | Advisories |
|---|---|---|---|
| cross-spawn | 7.0.6 | critical | GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f |
| brace-expansion | 1.1.12 and 2.0.2 | high | GHSA-f886-m6hf-6m8v, GHSA-3jxr-9vmj-r5cp, GHSA-mh99-v99m-4gvg, GHSA-rgw5-rvv9-x895, GHSA-q2hr-2g5m-vwhr, GHSA-qhr7-859c-m2p7, GHSA-6j4f-fj2g-mc7p |
| flatted | 3.3.3 | high | GHSA-25h7-pfq9-p65f, GHSA-rf6f-7fwh-wjgh |
| js-yaml | 4.1.1 | high | GHSA-h67p-54hq-rp68, GHSA-52cp-r559-cp3m, GHSA-5p4m-2wfm-xmqj, GHSA-2883-xcg3-v3hh |
| minimatch | 3.1.2 and 9.0.5 | high | GHSA-3ppc-4f35-3m26, GHSA-7r86-cg39-jmmj, GHSA-23c5-xmqv-rm74, GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4 |
| picomatch | 2.3.1 | high | GHSA-3v7f-55p6-f55p, GHSA-c2c7-rcm5-vvqj |
| ajv | 6.12.6 | moderate | GHSA-2g4f-4pwh-qvx6 |
| @humanfs/node | 0.16.7 | moderate | GHSA-p498-v437-472g |
