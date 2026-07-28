# W3A Test Strategy — Cari.In Web

## Baseline Test Audit

W3 started with 2 files and 8 passing tests:

| Required coverage | Baseline | Evidence / gap |
|---|:---:|---|
| Valid DTO | Pass | Frozen 13-field report accepted |
| Sensitive fields absent | Pass, implicit | Valid DTO contains only allowlist; strict schema rejects extras |
| Nested sensitive field | Pass | Nested `user_id` detected |
| Invalid enum | Gap | No direct invalid type/category/location/status test |
| Invalid date range | Partial | Oversize tested; end-before-start not tested |
| Excessive page size | Pass | Page 101 and pageSize 25 rejected |
| PII search | Pass | Email, NIM, phone rejected |
| Unknown field | Pass | Strict schema rejects harmless extra |

W3A added four focused cases without creating a broad suite:

- invalid enum and reversed date range;
- casing/camelCase/nested array/inherited denylist aliases;
- media treatment/URL/derivative invariants;
- Unicode/whitespace normalization and legitimate item identifiers;
- inclusive 365-day boundary.

Post-patch result: **2 files, 12/12 tests passed**.

## Test Layers by Sprint

### W4 — Primitives and Landing

- component behavior for Button, SearchField, Badge, Card, Header, Footer, and
  EmptyState;
- accessibility assertions for names, labels, heading order, focus, disabled/
  loading state, and color-independent status;
- route smoke tests for Indonesian canonical pages, English 308 redirects,
  placeholder/final robots behavior, and invalid public ID 404;
- filter query serialization unit tests before any landing quick-search writes a
  URL;
- visual regression at 375/768/1024/1440 for stable approved fixtures only.

### W4–W5 — Data Connection, Dashboard, Detail

- service mapper tests: unknown key/enum/date/URL, generic errors, no raw fallback;
- URL parser/serializer round-trip, deterministic parameter order, back/forward,
  and page reset on filter change;
- PostgREST grammar/wildcard escaping and PII rejection before URL/log/cache;
- deterministic sorting and offset page boundaries;
- loading, empty, retry, removed, resolved, and media failure component states;
- safe metadata/alt/OG tests using moderated fixtures;
- local/staging SQL contract tests under `anon`, owner, other user, and admin roles.

### W6 — Release Gate

- E2E smoke: landing → search → dashboard → detail → mobile CTA;
- WCAG automation plus manual keyboard, screen reader, zoom, reduced-motion, and
  contrast checks;
- cache/sitemap/CDN takedown drill;
- RLS/grant negative tests for raw tables and every status window boundary;
- rate-limit/page-depth abuse tests;
- cross-browser and Core Web Vitals budget;
- secret scan and production dependency audit.

## SQL Contract Test Minimum

The database apply review must prove:

1. anon can select exactly 13 view fields and execute stats;
2. anon cannot select/write raw tables or call moderation functions;
3. owner cannot self-approve or mutate protected public/publication fields;
4. another user cannot mutate/read private owner rows;
5. admin approval writes all public fields atomically;
6. hidden has no URL and approved/blurred uses a verified derivative;
7. pending/rejected/archived/expired rows never appear;
8. 90/30-day and Asia/Jakarta boundaries are correct;
9. public ID is random-format, unique, immutable, and never user-controlled;
10. rollback restores the captured schema/grant baseline in staging.

## Finding

## W3A-006 — Original Contract Suite Missed Two Explicit Acceptance Cases

**Severity:** Medium  
**Area:** Contract  
**Location:** `src/__tests__/public-data-contract.test.ts`, `src/__tests__/public-report-filters.test.ts`  
**Evidence:** Original 8 tests had no invalid enum assertion and tested only an excessive, not reversed, custom date range.  
**Impact:** A regression in enum rejection or start/end ordering could pass the advertised W3 gate.  
**Recommendation:** Add only the missing/high-value contract cases and retain broader component/E2E/SQL work for the sprint that implements those surfaces.  
**Required Before W4:** Yes  
**Status:** Closed; tests now 12/12.

## Technical Debt

Vitest emits Node deprecation warning `DEP0205` for `module.register()`. Tests are
green and production runtime is unaffected. Track upstream Vitest/Vite/Node
compatibility; do not force dependency upgrades during W3A.
