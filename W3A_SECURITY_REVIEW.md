# W3A Security Review — Cari.In Web

> Verdict: current disabled-data web foundation is safe to continue; database
> proposal is **not safe to apply**.

## Boundary Review

| Control | Result |
|---|---|
| Browser Supabase credential | Anon key only |
| Server Supabase credential | Same anon key; not privileged |
| Auth/session persistence | Disabled |
| Service-role/secret/password/JWT/admin credential | Not present |
| Raw report query in web | Not present |
| Profile/chat/notification query in web | Not present |
| Public write path | Not present |
| Remote data fallback | Not present |
| Remote SQL/storage mutation | Not performed |
| Error/environment value leakage | No secret value is echoed |
| Production dependency audit | 0 vulnerability |

Next.js placement is not authorization:

```text
Server Component + anon key
tetap tunduk pada database permission dan RLS.
```

## Allowlist and Denylist Review

Primary protection remains:

```text
allowlist projection
+
strict typed runtime contract
+
negative tests
```

The recursive denylist was hardened during W3A to normalize snake_case,
camelCase, separators, and casing; traverse arrays; detect enumerable inherited
keys; and stop safely on cyclic object graphs. It includes user/profile identity,
contact, NIM, private/admin/verification notes, raw location/description,
conversation/chat metadata, storage paths, identity/bank/card/serial numbers, and
prototype-pollution keys.

The strict response schema still rejects every unknown top-level or related-report
field, so an unknown future field does not become public merely because it is not
on the denylist.

## Search and PII Review

Current filter boundary:

- trims, NFKC-normalizes, and collapses whitespace;
- requires 3–100 normalized characters;
- rejects email, 9-digit NIM, and Indonesian phone-shaped input;
- rejects empty/whitespace-only input;
- intentionally allows item identifiers such as `iPhone 13`, `A52`, `BCA card`,
  `Kunci B12`, and `Laptop X441`.

Date-looking and serial-like item text is not rejected because that would create
false positives for legitimate objects. HTML/script input is not rendered as HTML
by React, but the future PostgREST query mapper must still escape filter grammar,
`%`, `_`, backslash, comma, parentheses, quotes, and control characters. Suspicious
URLs should be rejected or treated as ordinary non-link text before query state is
written to a shareable URL. Raw query values must not enter logs/analytics.

## Media Security Review

| Question | Review answer |
|---|---|
| Is source bucket public? | Yes in current mobile baseline; this remains a launch blocker |
| Is direct public URL exposed by web now? | No remote fetch exists |
| Does hidden return a URL? | Runtime schema and proposed view both enforce no URL |
| Is blurred operational? | No verified derivative workflow exists remotely |
| Does proposal assume derivatives? | Yes; approved/blurred require a derivative URL |
| Can source file be guessed/accessed? | Existing public bucket objects remain reachable if URL/path is known |
| Is Next image host prepared? | Yes, restricted to the derivative bucket path on the known Supabase host |
| Is metadata safe? | SOP requires random filename and EXIF stripping, but this is not technically verified |
| Is alt text safe? | Strategy must derive from moderated title/category, never raw description or filename |

W3A strengthened runtime validation so an accepted photo URL must be HTTPS and
use `/storage/v1/object/public/report-photos-public/`. This does not prove that the
file was actually resized, stripped, or irreversibly blurred.

Realistic MVP recommendation, as a formal change request rather than a silent
scope change: if a verified manual blurred derivative cannot be produced, allow
admins to choose only `approved` or `hidden` and park `blurred` until the media
pipeline/SOP is demonstrably effective. The frozen enum remains unchanged until
the user approves that change request.

## SEO and Privacy Review

- Placeholder pages now inherit `noindex, follow`.
- Dashboard and placeholder detail are explicitly noindex.
- Invalid/not-found routes return 404 and Next.js injects noindex.
- English aliases return one-way 308 redirects to Indonesian routes.
- Static metadata contains no user/report private data.
- Dynamic detail metadata, safe OG image selection, canonical URLs, sitemap,
  resolved indexing, and 410 archived behavior remain W5/W6 requirements.
- No cached raw title, location, image, or description is echoed on 404.

## Findings

## W3A-001 — Authenticated Report Writes Can Bypass Public Moderation

**Severity:** High  
**Area:** Security  
**Location:** `cariin-mobile/supabase-schema.sql` (`reports_update_self`); `database/001-public-report-projection.sql` (trigger and view)  
**Evidence:** Existing owner UPDATE policy selects pending/approved rows but its `WITH CHECK` only checks `user_id`. Mobile successfully updates approved rows, proving the authenticated role has UPDATE capability. The proposal exposes mutable `title`, `type`, `event_time`, and new public columns; its trigger only fires for INSERT or updates of `status, public_id`. PostgreSQL RLS controls rows, not which columns may change; Supabase documents that table-level UPDATE must be revoked before narrower column grants are effective.  
**Impact:** An authenticated owner can self-transition or edit values consumed by the owner-executed public view without a new admin moderation decision, potentially publishing PII, exact location-like labels, source URLs, invalid treatment, or manipulated retention data.  
**Recommendation:** Before apply, redesign the complete write boundary: constrain status transitions in `WITH CHECK`/RPC, revoke table-level UPDATE and grant only reviewed mobile-editable columns or move writes behind RPC, protect all public/publication fields, and define whether editing an approved report returns it to pending or updates a separately moderated snapshot. Add owner/admin/other-user negative tests. See [Supabase Column Level Security](https://supabase.com/docs/guides/database/postgres/column-level-security) and [PostgreSQL Row Security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html).  
**Required Before W4:** Yes

## W3A-004 — Recursive Denylist Did Not Normalize Aliases or Prototype Keys

**Severity:** Medium  
**Area:** Security / Contract  
**Location:** `src/lib/public-data/denylist.ts`, `src/__tests__/public-data-contract.test.ts`  
**Evidence:** Baseline matched exact case-sensitive own keys only and omitted required aliases such as `private_notes`, storage path, identity/bank/serial numbers, and chat metadata.  
**Impact:** Defense-in-depth negative scans could miss camelCase, mixed-case, array, or inherited aliases, even though the strict allowlist still rejected current DTO extras.  
**Recommendation:** Normalize keys, broaden aliases, scan arrays/inherited enumerable keys, handle cycles, and keep strict allowlist as primary protection.  
**Required Before W4:** Yes  
**Status:** Closed by minimal W3A patch and regression tests.

## W3A-005 — Media DTO Allowed Contradictory Treatment and URL States

**Severity:** Medium  
**Area:** Security / Contract  
**Location:** `src/lib/public-data/public-report.schema.ts`  
**Evidence:** Baseline accepted any URL scheme/origin/path and did not relate `photo_treatment` to URL nullability.  
**Impact:** A malformed future response could mark a source photo as hidden while returning its URL, or mark approved/blurred without a real derivative.  
**Recommendation:** Enforce hidden-null, derivative-required for approved/blurred, HTTPS, and derivative bucket path at the runtime boundary; preserve DB/storage controls.  
**Required Before W4:** Yes  
**Status:** Closed by minimal W3A patch and tests.

## W3A-007 — Foundation Placeholder Pages Were Indexable

**Severity:** Medium  
**Area:** Security / UX  
**Location:** `src/app/layout.tsx`, placeholder pages  
**Evidence:** Baseline HTTP smoke test showed `index, follow` on `/`, `/tentang`, `/privasi`, and `/faq`, while content explicitly said final UI/data was not available.  
**Impact:** Search engines could index incomplete claims and technical placeholder copy before privacy-reviewed public content exists.  
**Recommendation:** Default W3/W3A placeholders to noindex; opt finalized routes into indexing deliberately in W4–W6.  
**Required Before W4:** Yes  
**Status:** Closed by minimal W3A patch.

## W3A-008 — Source Media Privacy and Blurred Derivative Are Not Operational

**Severity:** Medium  
**Area:** Security  
**Location:** Mobile `report-photos` bucket baseline; `database/README.md`; `next.config.ts`  
**Evidence:** Source bucket is documented public; no remote derivative bucket/process/SOP verification was performed; SQL accepts a text URL supplied by the moderation path.  
**Impact:** Hidden in the web payload cannot revoke an already-known public source URL, and blurred cannot be claimed without a permanent derivative.  
**Recommendation:** Keep public media/data disabled. Before launch, create an approved storage change set, private-source migration plan, manual/automated derivative validation, EXIF/filename checks, deletion/CDN drill, and negative guessed-URL tests.  
**Required Before W4:** No

## W3A-009 — Search Query Execution and URL Serialization Are Not Yet Hardened

**Severity:** Medium  
**Area:** Security  
**Location:** `src/lib/public-data/search-safety.ts`, future public report service  
**Evidence:** Input shape validation exists, but no PostgREST mapper, wildcard escaping, canonical query serializer, rate limiter, or raw-query log policy implementation exists.  
**Impact:** A naive W4 query string interpolation could change PostgREST filter meaning, permit wildcard enumeration, leak PII-shaped input into URLs, or destabilize cache keys.  
**Recommendation:** Implement one allowlisted serializer/mapper with grammar escaping, deterministic parameter order, PII rejection before URL mutation, and tests for markup, URL, wildcard, Unicode, control characters, and share/back behavior. Rate limiting remains a W6 launch gate.  
**Required Before W4:** No

## Security Verdict

Current web runtime has no Critical/High exposure because it never fetches remote
data. The unapplied SQL proposal contains a High moderation/write-boundary issue
and must not enter apply review as-is.
