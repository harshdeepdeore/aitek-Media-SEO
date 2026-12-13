# Dependency advisories (production), 13 December 2026

Output of `npm audit --omit=dev` analysed against package-lock.json. Read-only: nothing was installed or changed.
IDs are GitHub advisory IDs: https://github.com/advisories/<ID>

```
totals {"info":0,"low":0,"moderate":2,"high":18,"critical":2,"total":22}

#1 mongodb 7.0.0 | critical | transitive | nodes node_modules/mongodb
  required by: mongoose "~7.0"
  - [critical] MongoDB Node.js driver SRV validation can redirect database traffic outside the expected domain | GHSA-qmhq-mh7j-xr7c | affects >=3.3.3 <7.8.0
  - [high] MongoDB Node.js driver timeout can expose other users’ database replies | GHSA-77w5-j825-v4qm | affects >=7.0.0 <7.8.0
  - [moderate] MongoDB Node.js Driver: OIDC ENVIRONMENT confusion bypasses ALLOWED_HOSTS and leaks human-callback bearer tokens | GHSA-c5cf-gf4q-92vj | affects >=6.7.0 <7.9.0
  lowest fixed version: 7.9.0 (same major)
  npm suggests: compatible update

#2 mongoose 9.1.5 | critical | DIRECT | nodes node_modules/mongoose
  vulnerable because of: mongodb
  required by: (this project) "^9.1.5"
  - [high] Mongoose's Improper Sanitization of $nor in sanitizeFilter May Allow NoSQL Injection | GHSA-wpg9-53fq-2r8h | affects >=9.0.0 <=9.1.5
  - [moderate] Mongoose: Prototype pollution in mongoose update casting via __proto__-prefixed dotted path (Schema._getSchema/path getter) | GHSA-664h-wqgq-64gw | affects >=9.0.0 <9.7.2
  - [high] Mongoose: Connection-level sanitizeFilter not applied | GHSA-gg4r-jv3p-qx3c | affects >=9.0.0 <9.11.4
  - [critical] Mongoose: sanitizeFilter not applied on countDocuments | GHSA-pcrw-h46h-c93h | affects >=9.0.0 <9.9.2
  - [moderate] Mongoose: Discriminator key values matching inherited properties (e.g. __t: 'constructor') bypass schema casting and can poison collections | GHSA-wr5m-5jph-8m96 | affects >=9.0.0 <9.11.4
  - [high] Mongoose walks into inherited properties when hydrating, setting, and merging, allowing overwrites of built-in functions (denial of service) and shared schema state | GHSA-8332-j7wj-wjw4 | affects >=9.0.0 <9.11.4
  - [moderate] Mongoose: Prototype pollution via Schema.prototype.virtual() | GHSA-6972-9mcm-vhwj | affects >=9.0.0 <9.11.4
  - [moderate] Mongoose: `sanitizeFilter` bypass via MongoDB internal top-level query operators such as `$_internalSchemaXor` | GHSA-25v4-hrwm-qj9f | affects >=9.0.0 <9.12.2
  - [high] Mongoose: sanitizeProjection can be bypassed to include fields deselected with `select: false` | GHSA-xfcm-rmv3-crmq | affects >=9.0.0 <9.12.2
  - [moderate] Mongoose: sanitizeProjection does not strip projection expressions, allowing field values to be read under other keys | GHSA-5554-xpxf-j3jr | affects >=9.0.0-rc0 <9.12.2
  lowest fixed version: 9.12.2 (same major)
  npm suggests: compatible update

#3 @calcom/atoms 2.3.5 | high | DIRECT | nodes node_modules/@calcom/atoms
  vulnerable because of: dompurify, react-use
  required by: (this project) "^2.3.5"
  npm suggests: @calcom/atoms@2.3.1 (breaking)

#4 @cloudinary-util/url-loader 5.10.4 | high | transitive | nodes node_modules/@cloudinary-util/url-loader
  vulnerable because of: zod
  required by: next-cloudinary "5.10.4"
  npm suggests: next-cloudinary@7.1.1 (breaking)

#5 @tiptap/core 3.18.0 | high | transitive | nodes node_modules/@tiptap/core
  required by: @tiptap/extension-blockquote "^3.18.0"; @tiptap/extension-bold "^3.18.0"; @tiptap/extension-bubble-menu "^3.18.0"; @tiptap/extension-code "^3.18.0"; @tiptap/extension-code-block "^3.18.0"; @tiptap/extension-document "^3.18.0"
  - [high] Tiptap: Quadratic ReDoS in block and inline Markdown attribute parsing | GHSA-j95f-988m-3j2f | affects >=3.7.0 <3.30.5
  - [moderate] Tiptap: mergeAttributes() turns an own __proto__ key into inherited executable DOM attributes | GHSA-cp6q-959q-f8rh | affects >=3.0.0-next.0 <3.30.4
  lowest fixed version: 3.30.5 (same major)
  npm suggests: compatible update

#6 axios 1.13.4 | high | DIRECT | nodes node_modules/axios
  required by: (this project) "^1.13.4"
  - [moderate] Axios has a NO_PROXY Hostname Normalization Bypass that Leads to SSRF | GHSA-3p68-rc4w-qgx5 | affects >=1.0.0 <1.15.0
  - [moderate] Axios: Authentication Bypass via Prototype Pollution Gadget in `validateStatus` Merge Strategy | GHSA-w9j2-pvgh-6h63 | affects >=1.0.0 <1.15.1
  - [high] Axios: Incomplete Fix for CVE-2025-62718 — NO_PROXY Protection Bypassed via RFC 1122 Loopback Subnet (127.0.0.0/8) in Axios 1.15.0 | GHSA-pmwg-cvhr-8vh7 | affects >=1.0.0 <1.15.1
  - [moderate] Axios: Invisible JSON Response Tampering via Prototype Pollution Gadget in `parseReviver` | GHSA-3w6x-2g7m-8v23 | affects >=1.0.0 <1.15.2
  - [low] Axios: Null Byte Injection via Reverse-Encoding in AxiosURLSearchParams | GHSA-xhjh-pmcv-23jw | affects >=1.0.0 <1.15.1
  - [moderate] Axios: CRLF Injection in multipart/form-data body via unsanitized blob.type in formDataToStream | GHSA-445q-vr5w-6q77 | affects >=1.0.0 <1.15.1
  - [moderate] Axios: no_proxy bypass via IP alias allows SSRF | GHSA-m7pr-hjqh-92cm | affects >=1.0.0 <1.15.1
  - [moderate] Axios' HTTP adapter-streamed uploads bypass maxBodyLength when maxRedirects: 0 | GHSA-5c9x-8gcm-mpgx | affects >=1.0.0 <1.15.1
  - [moderate] Axios: HTTP adapter streamed responses bypass maxContentLength | GHSA-vf2m-468p-8v99 | affects >=1.0.0 <1.15.1
  - [high] Axios: Prototype Pollution Gadgets - Response Tampering, Data Exfiltration, and Request Hijacking | GHSA-pf86-5x62-jrwf | affects >=1.0.0 <1.15.1
  - [high] Axios: Header Injection via Prototype Pollution | GHSA-6chq-wfr3-2hj9 | affects >=1.0.0 <1.15.1
  - [moderate] Axios: XSRF Token Cross-Origin Leakage via Prototype Pollution Gadget in `withXSRFToken` Boolean Coercion | GHSA-xx6v-rp6x-q39c | affects >=1.0.0 <1.15.1
  - [high] Axios is Vulnerable to Denial of Service via __proto__ Key in mergeConfig | GHSA-43fc-jf86-j433 | affects >=1.0.0 <=1.13.4
  - [high] Axios has prototype pollution read-side gadgets in HTTP adapter that allow credential injection and request hijacking | GHSA-q8qp-cvcw-x6jj | affects >=1.0.0 <1.15.2
  - [moderate] Axios has Unrestricted Cloud Metadata Exfiltration via Header Injection Chain | GHSA-fvcv-3m26-pcqx | affects >=1.0.0 <1.15.0
  - [moderate] Axios: unbounded recursion in toFormData causes DoS via deeply nested request data | GHSA-62hf-57xw-28j9 | affects >=1.0.0 <1.15.1
  - [high] Axios: Regular Expression Denial of Service (ReDoS) via Cookie Name Injection | GHSA-hfxv-24rg-xrqf | affects >=1.0.0 <1.16.0
  - [high] Allocation of Resources Without Limits or Throttling in Axios | GHSA-777c-7fjr-54vf | affects >=1.7.0 <1.16.0
  - [high] Axios: Proxy-Authorization Credential Leak to Origin Server Across HTTP-to-HTTPS Redirect in Axios Node.js HTTP Adapter | GHSA-p92q-9vqr-4j8v | affects >=1.0.0 <1.16.0
  - [high] Axios: Proxy-Authorization header leaks to redirect target when proxy is re-evaluated to direct connection | GHSA-j5f8-grm9-p9fc | affects >=1.0.0 <1.16.0
  - [high] axios Vulnerable to Credential Theft and Response Hijacking via Prototype Pollution Gadget in Config Merge | GHSA-3g43-6gmg-66jw | affects >=1.0.0 <1.15.2
  - [high] axios Vulnerable to Full Man-in-the-Middle via Prototype Pollution Gadget in `config.proxy` | GHSA-35jp-ww65-95wh | affects >=1.0.0 <1.16.0
  - [moderate] axios has DoS & Header Injection via Prototype Pollution Read-Side Gadgets in axios merge functions | GHSA-898c-q2cr-xwhg | affects >=1.0.0 <1.16.0
  - [moderate] Axios: Prototype pollution gadgets can alter axios request construction | GHSA-mmx7-hfxf-jppx | affects >=1.0.0 <1.18.0
  - [moderate] Axios: Deep formToJSON Key Recursion Can Cause Denial of Service | GHSA-pmv8-rq9r-6j72 | affects >=1.0.0 <1.18.0
  - [moderate] Axios: HTTP/2 streamed uploads bypass `maxBodyLength` | GHSA-mwf2-3pr3-8698 | affects >=1.13.0 <1.18.0
  - [moderate] Axios: Nested axios option objects can consume polluted prototype values | GHSA-7q8q-rj6j-mhjq | affects >=1.0.0 <1.18.0
  - [moderate] Axios: Fetch adapter `ReadableStream` uploads bypass `maxBodyLength` | GHSA-jqh4-m9w3-8hp9 | affects >=1.7.0 <1.18.0
  - [moderate] Axios: Excessive recursion in formDataToJSON can cause denial of service | GHSA-42h9-826w-cgv3 | affects >=1.0.0 <1.18.0
  - [moderate] Axios: Prototype pollution gadget in fetch adapter can alter outbound requests | GHSA-vh66-26gq-q6x8 | affects >=1.7.0 <1.20.0
  - [moderate] Axios: Prototype-Pollution Gadget in the Default Instance Allows Inherited Object.prototype.method to Override HTTP Method | GHSA-9fr6-4gfg-395g | affects >=1.0.0 <1.20.0
  - [high] Axios: HTTP/2 adapter bypasses configured DNS lookup and proxy controls | GHSA-3pq3-5fj3-cg6v | affects >=1.13.0 <1.20.0
  - [high] Axios: Denial of Service via Unhandled 'error' Event in HTTP/2 ClientHttp2Session Initialization | GHSA-542g-h47m-68v8 | affects >=1.13.0 <1.20.0
  - [moderate] Axios: Header Injection via Inherited headers After Minimal Interceptor | GHSA-j8rh-479h-cp32 | affects >=1.0.0 <1.20.0
  - [moderate] Axios: Fetch Adapter Header Injection via Inherited FormData getHeaders | GHSA-4hqw-qxg8-jxx2 | affects >=1.12.0 <1.20.0
  lowest fixed version: 1.20.0 (same major)
  npm suggests: compatible update

#7 dompurify 3.3.1 | high | transitive | nodes node_modules/dompurify
  required by: @calcom/atoms "3.3.1"
  - [moderate] DOMPurify contains a Cross-site Scripting vulnerability | GHSA-v2wj-7wpq-c8vv | affects >=3.1.3 <=3.3.1
  - [moderate] DOMPurify: FORBID_TAGS bypassed by function-based ADD_TAGS predicate (asymmetry with FORBID_ATTR fix) | GHSA-h7mw-gpvr-xq4m | affects <3.4.0
  - [moderate] DOMPurify has a SAFE_FOR_TEMPLATES bypass in RETURN_DOM mode | GHSA-crv5-9vww-q3g8 | affects >=1.0.10 <3.4.0
  - [moderate] DOMPurify: Prototype Pollution to XSS Bypass via CUSTOM_ELEMENT_HANDLING Fallback | GHSA-v9jr-rg53-9pgp | affects >=3.0.1 <3.4.0
  - [moderate] DOMPurify: Cross-realm IN_PLACE sanitization leaves executable markup intact via realm-bound `instanceof` checks | GHSA-hpcv-96wg-7vj8 | affects <=3.4.5
  - [moderate] DOMPurify: IN_PLACE mode preserves attributes of a clobbered root element, allowing XSS via attacker-controlled root DOM | GHSA-r47g-fvhr-h676 | affects <=3.4.5
  - [moderate] DOMPurify IN_PLACE Sanitization Bypass via Attached Shadow Root Inside <template>.content | GHSA-rp9w-3fw7-7cwq | affects <=3.4.6
  - [moderate] DOMPurify: Permanent `ALLOWED_ATTR` pollution via `setConfig()` bypassing the hook clone-guard (incomplete fix of the 3.4.7 hook-pollution patch) | GHSA-cmwh-pvxp-8882 | affects <=3.4.10
  - [low] DOMPurify: Trusted Types policy survives `clearConfig()` and can poison later `RETURN_TRUSTED_TYPE` output | GHSA-vxr8-fq34-vvx9 | affects <3.4.9
  - [low] DOMPurify: SAFE_FOR_TEMPLATES bypass - template expressions survive sanitization inside <template> content when using DOM output modes | GHSA-gvmj-g25r-r7wr | affects >=3.0.0 <=3.4.7
  - [low] DOMPurify: `IN_PLACE` mode trusts attacker-controlled `nodeName` on live non-form nodes, allowing script retention and XSS via attacker-supplied DOM objects | GHSA-x4vx-rjvf-j5p4 | affects <=3.4.6
  - [moderate] DOMPurify: Hook mutation of `data.allowedTags` / `data.allowedAttributes` permanently pollutes `DEFAULT_ALLOWED_TAGS` / `DEFAULT_ALLOWED_ATTR` | GHSA-76mc-f452-cxcm | affects <3.4.7
  - [moderate] DOMPurify's ADD_TAGS function form bypasses FORBID_TAGS due to short-circuit evaluation | GHSA-39q2-94rc-95cp | affects <=3.3.3
  - [moderate] DOMPurify ADD_ATTR predicate skips URI validation | GHSA-cjmm-f4jc-qw8r | affects <=3.3.1
  - [moderate] DOMPurify USE_PROFILES prototype pollution allows event handlers | GHSA-cj63-jhhr-wcxv | affects <=3.3.1
  - [moderate] DOMPurify is vulnerable to mutation-XSS via Re-Contextualization  | GHSA-h8r8-wccr-v5f2 | affects <3.3.2
  - [moderate] DOMPurify: IN_PLACE hook removal leaves a detached subtree executable, causing XSS | GHSA-55q2-fjhq-7xh7 | affects <=3.4.12
  - [low] DOMPurify: `CUSTOM_ELEMENT_HANDLING` bypasses `afterSanitizeElements` for allowed custom elements. | GHSA-c2j3-45gr-mqc4 | affects <=3.4.11
  - [low] DOMPurify: IN_PLACE returns a force-removed rawtext root whose text carries attacker markup — pure HTML reparse executes | GHSA-6688-9rhm-gjv2 | affects <=3.4.15
  - [low] DOMPurify: SMIL attributeName=href guard is skipped when PARSER_MEDIA_TYPE is application/xhtml+xml | GHSA-c6gr-qvv4-5v3f | affects <=3.4.16
  - [low] DOMPurify IN_PLACE: hook that removes a parent or sibling leaves the detached subtree's event handlers armed (incomplete fix for GHSA-p98j-92pf-mc4p) | GHSA-mrv2-3pqr-j5jr | affects <=3.4.16
  - [moderate] DOMPurify: SAFE_FOR_TEMPLATES bypass: template expressions reassemble when sanitized output is reparsed (nested <form> and orphaned end tags) | GHSA-qm7q-q8h9-jg8q | affects <3.4.18
  - [high] DOMPurify SAFE_FOR_TEMPLATES bypass: nested <form> makes a template expression reassemble when sanitized output is reparsed | GHSA-hrxw-jjj6-2g2j | affects <3.5.0
  lowest fixed version: 3.5.0 (same major)
  npm suggests: @calcom/atoms@2.3.1 (breaking)

#8 form-data 4.0.5 | high | transitive | nodes node_modules/form-data
  required by: axios "^4.0.4"
  - [high] form-data: CRLF injection in form-data via unescaped multipart field names and filenames | GHSA-hmw2-7cc7-3qxx | affects >=4.0.0 <4.0.6
  lowest fixed version: 4.0.6 (same major)
  npm suggests: compatible update

#9 js-cookie 2.2.1 | high | transitive | nodes node_modules/js-cookie
  required by: react-use "^2.2.1"
  - [high] JavaScript Cookie: Per-instance prototype hijack in assign() enables cookie-attribute injection | GHSA-qjx8-664m-686j | affects <=3.0.5
  lowest fixed version: 3.0.6 (NEW MAJOR)
  npm suggests: compatible update

#10 linkify-it 5.0.0 | high | transitive | nodes node_modules/linkify-it
  required by: markdown-it "^5.0.0"
  - [high] LinkifyIt#match scan loop has quadratic algorithmic complexity | GHSA-22p9-wv53-3rq4 | affects <=5.0.0
  - [high] linkify-it: Quadratic-complexity DoS via the `mailto:` validator scan-loop on attacker text | GHSA-v245-v573-v5vm | affects <=5.0.1
  lowest fixed version: 5.0.2 (same major)
  npm suggests: compatible update

#11 markdown-it 14.1.0 | high | transitive | nodes node_modules/markdown-it
  required by: prosemirror-markdown "^14.0.0"
  - [moderate] markdown-it is has a Regular Expression Denial of Service (ReDoS) | GHSA-38c4-r59v-3vqw | affects >=13.0.0 <14.1.1
  - [moderate] markdown-it: Quadratic complexity DoS in smartquotes rule via replaceAt string operations | GHSA-6v5v-wf23-fmfq | affects <=14.1.1
  - [high] markdown-it: Quadratic complexity in smartquotes with unmatched closing quotes | GHSA-r7fv-28h4-cvq7 | affects <14.3.2
  - [low] markdown-it: Quadratic-time denial of service in inline HTML parsing with html enabled | GHSA-vfgh-jcmw-g37q | affects <14.3.3
  - [high] markdown-it: Quadratic-time rendering of a single multi-line link reference definition with default options (regression since 14.0) | GHSA-gfr2-rv44-r23c | affects >=14.1.0 <14.3.3
  - [moderate] markdown-it linkify: true has two quadratic paths, so a few hundred KB of markdown blocks the event loop for tens of seconds | GHSA-253c-mchw-3w2r | affects <14.3.1
  lowest fixed version: 14.3.3 (same major)
  npm suggests: compatible update

#12 nanoid 3.3.11 | high | transitive | nodes node_modules/nanoid
  required by: postcss "^3.3.6"; postcss "^3.3.11"
  - [high] nanoid: non-secure generators can loop indefinitely with negative size | GHSA-28wg-ghj8-5hjv | affects <3.3.16
  - [high] nanoid: custom generators can loop indefinitely when size is zero | GHSA-2v37-7h3g-55p8 | affects <3.3.18
  - [high] nanoid: Integer Overflow or Wraparound | GHSA-xwg4-73v4-xw9w | affects <3.3.12
  lowest fixed version: 3.3.18 (same major)
  npm suggests: compatible update

#13 next-cloudinary 6.17.5 | high | DIRECT | nodes node_modules/next-cloudinary
  vulnerable because of: @cloudinary-util/url-loader
  required by: (this project) "^6.17.5"
  npm suggests: next-cloudinary@7.1.1 (breaking)

#14 nodemailer 8.0.0 | high | DIRECT | nodes node_modules/nodemailer
  required by: (this project) "^8.0.0"
  - [low] Nodemailer has SMTP command injection due to unsanitized `envelope.size` parameter | GHSA-c7w3-x93f-qmm8 | affects <8.0.4
  - [moderate] Nodemailer Vulnerable to SMTP Command Injection via CRLF in Transport name Option (EHLO/HELO)  | GHSA-vvjj-xcjg-gr5g | affects <=8.0.4
  - [moderate] Nodemailer: CRLF injection in Nodemailer List-* header comments allows arbitrary message header injection | GHSA-268h-hp4c-crq3 | affects <=8.0.8
  - [moderate] Nodemailer jsonTransport bypasses disableFileAccess and disableUrlAccess during message normalization | GHSA-wqvq-jvpq-h66f | affects <=8.0.8
  - [high] Nodemailer: Message-level raw option bypasses disableFileAccess/disableUrlAccess, enabling arbitrary file read and full-response SSRF in the delivered message | GHSA-p6gq-j5cr-w38f | affects <=9.0.0
  - [moderate] Nodemailer: resolveContent() on a MailMessage bypasses disableFileAccess/disableUrlAccess when called with the legacy signature | GHSA-8m3c-c648-2xjj | affects <=9.1.0
  - [moderate] Nodemailer: IDN/Punycode domain allow-list bypass leads to email delivery to an attacker-controlled domain | GHSA-wmmp-3585-3rmp | affects <9.1.0
  - [high] Nodemailer: Quadratic (O(n²)) time complexity in addressparser allows remote denial of service via a crafted address list | GHSA-2x7j-588g-ccc2 | affects <9.1.0
  - [moderate] Nodemailer: Recipient-domain validation bypass via RFC 5322 comment mis-parsing leads to email delivery to an attacker-controlled domain | GHSA-cc9r-2j5m-2m83 | affects >=6.9.16 <9.1.0
  - [moderate] Nodemailer: Process-global DNS cache reuses TLS `servername` across transports, enabling cross-tenant SMTP credential disclosure | GHSA-6vj9-mwq6-2f5v | affects >=5.0.0 <10.0.2
  - [moderate] Nodemailer: Nested structured recipient arrays bypass the parser depth limit and cause stack exhaustion DoS | GHSA-8vvx-rff5-p5rq | affects <10.0.2
  - [high] Nodemailer: Quadratic backtracking in the addressparser free-text fallback allows remote denial of service | GHSA-v53p-9fqp-m79j | affects <=10.0.5
  - [high] Nodemailer: Improper TLS Certificate Validation in OAuth2 Token Fetch Enables Credential Interception | GHSA-r7g4-qg5f-qqm2 | affects <=8.0.7
  - [moderate] Nodemailer: Quadratic (O(n^2)) DKIM header unfolding lets a large folded header cause remote denial of service during signing | GHSA-39m8-27wv-hr27 | affects >=3.0.0 <=10.0.9
  - [moderate] Nodemailer: A nested comment ends early in addressparser, releasing the rest of the comment as a recipient | GHSA-8c8m-p3m8-cjg8 | affects >=3.0.0 <10.1.4
  - [moderate] Nodemailer: A ";" inside a quoted string or comment ends an address group early in addressparser, turning display text into a recipient | GHSA-m943-m63m-w62w | affects >=3.0.0 <10.1.4
  - [moderate] Nodemailer: A ">" inside a quoted local part ends an angle-addr early in addressparser, delivering to a domain the header does not name | GHSA-85x2-q946-cp5h | affects >=3.0.0 <10.1.4
  - [moderate] Nodemailer: Quadratic backtracking in SMTP AUTH mechanism detection regexes allows pre-auth remote denial of service | GHSA-4ffr-jq9g-5ffx | affects >=3.0.0 <=10.0.12
  - [moderate] Nodemailer: RFC 5322 comment inside an angle-bracket address is never stripped | GHSA-g73g-hqqh-jr95 | affects >=3.0.0 <=10.0.12
  - [moderate] Nodemailer: Quadratic (O(n^2)) SMTP client reply parsing lets a malicious server or MITM cause a pre-auth remote denial of service | GHSA-4g23-2xm8-66gc | affects >=3.0.0 <=10.0.9
  lowest fixed version: 10.1.4 (NEW MAJOR)
  npm suggests: nodemailer@10.6.6 (breaking)

#15 postcss 8.4.31 | high | transitive | nodes node_modules/next/node_modules/postcss
  required by: @tailwindcss/postcss "^8.4.41"; next "8.4.31"
  - [moderate] PostCSS has XSS via Unescaped </style> in its CSS Stringify Output | GHSA-qx2v-qp2m-jg93 | affects <8.5.10
  - [high] PostCSS: Arbitrary file read and information disclosure via attacker-controlled sourceMappingURL in CSS comments | GHSA-6g55-p6wh-862q | affects <=8.5.11
  - [moderate] PostCSS: incomplete fix of GHSA-6g55-p6wh-862q — attacker-controlled sourceMappingURL reads arbitrary .map files when `from` is unset | GHSA-fxqj-rqcc-2cmp | affects <=8.5.22
  - [high] PostCSS: Path Traversal in Previous Source Map Auto-Loading (sourceMappingURL) leads to Arbitrary .map File Disclosure | GHSA-r28c-9q8g-f849 | affects <=8.5.17
  lowest fixed version: 8.5.23 (same major)
  npm suggests: next@15.5.29

#16 prosemirror-view 1.41.5 | high | transitive | nodes node_modules/prosemirror-view
  required by: @tiptap/pm "^1.38.1"; prosemirror-dropcursor "^1.1.0"; prosemirror-gapcursor "^1.0.0"; prosemirror-history "^1.31.0"; prosemirror-state "^1.27.0"; prosemirror-tables "^1.41.4"
  - [high] ProseMirror has a XSS vulnerability in prosemirror-view's paste handling | GHSA-c8x8-7fp4-3x9w | affects <1.42.3
  lowest fixed version: 1.42.3 (same major)
  npm suggests: compatible update

#17 react-use 17.6.0 | high | transitive | nodes node_modules/react-use
  vulnerable because of: js-cookie
  required by: @calcom/atoms "17.6.0"
  npm suggests: compatible update

#18 sharp 0.34.5 | high | transitive | nodes node_modules/sharp
  required by: next "^0.34.3 || ^0.35.5"
  - [high] sharp inherited vulnerabilities in libvips: CVE-2026-33327, CVE-2026-33328, CVE-2026-35590, CVE-2026-35591 | GHSA-f88m-g3jw-g9cj | affects <0.35.0
  - [high] sharp: Vulnerabilities in libheif: GHSA-g89c-p67h-r497 and GHSA-2jg2-4ch7-h545 | GHSA-rgj7-g3m4-5g8c | affects <0.35.4
  - [high] sharp : Vulnerability in librsvg dependency CVE-2026-96889 | GHSA-wq5f-xc86-pv6w | affects <0.35.5
  lowest fixed version: 0.35.5 (same major)
  npm suggests: compatible update

#19 source-map-js 1.2.1 | high | transitive | nodes node_modules/source-map-js
  required by: @tailwindcss/node "^1.2.1"; postcss "^1.0.2"; postcss "^1.2.1"
  - [high] source-map-js allows event-loop denial of service through indexed source-map section offsets | GHSA-68fv-2mgg-jv7q | affects >=1.0.0 <1.2.2
  lowest fixed version: 1.2.2 (same major)
  npm suggests: compatible update

#20 zod 3.25.76 | high | transitive | nodes node_modules/zod
  required by: @cloudinary-util/url-loader "^3.22.4"
  - [high] Zod can exhaust memory while validating oversized constrained collections | GHSA-mrhx-c7xc-m3w5 | affects <4.6.6
  lowest fixed version: 4.6.6 (NEW MAJOR)
  npm suggests: next-cloudinary@7.1.1 (breaking)

#21 follow-redirects 1.15.11 | moderate | transitive | nodes node_modules/follow-redirects
  required by: axios "^1.15.6"
  - [moderate] follow-redirects leaks Custom Authentication Headers to Cross-Domain Redirect Targets | GHSA-r4q5-vmmm-2653 | affects <=1.15.11
  lowest fixed version: 1.16.0 (same major)
  npm suggests: compatible update

#22 next 15.5.28 | moderate | DIRECT | nodes node_modules/next
  vulnerable because of: postcss
  required by: (this project) "15.5.28"; next-cloudinary "^12 || ^13 || ^14 || >=15.0.0-rc || ^15"
  - [moderate] Next.js: SVG rejection bypass in the image optimization | GHSA-7qx7-33qx-rqx2 | affects >=15.0.0 <=15.5.28
  - [moderate] Next.js: HttpOnly cookie exposure through internal response header on Next.js Edge runtime routes | GHSA-f3mh-rxg3-f5g2 | affects >=15.0.0 <=15.5.28
  - [moderate] Next.js: Cross-client response injection and disclosure in self-hosted Next.js applications forwarding fetched responses | GHSA-pc58-hwjq-p385 | affects <=15.5.28
  lowest fixed version: 15.5.29 (same major)
  npm suggests: next@15.5.29

```
