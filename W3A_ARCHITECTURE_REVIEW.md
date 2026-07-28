# W3A Architecture Review — Cari.In Web

> Review date: 28 Juli 2026  
> Scope: independent pre-implementation review  
> Remote SQL: **NOT APPLIED**  
> Git commit/push: **NOT PERFORMED**

## Executive Verdict

Fondasi source web layak dipakai untuk **W4 static Design System Primitives dan
Landing Page yang tidak bergantung pada remote public data**. Boundary service
yang eksplisit, Server Components default, TypeScript strict, route canonical,
dan runtime validation memberi dasar yang maintainable.

Fondasi belum layak untuk public-data connection atau SQL apply. Dua High finding
di write/moderation boundary database masih terbuka. Karena W4 entry gate meminta
tidak ada High issue, gate keseluruhan dinyatakan **Failed**. Pengecualian dari
W2A tetap berlaku: pekerjaan landing statis boleh dimulai setelah izin user selama
service remote tetap unavailable.

## Source Priority Applied

Review menggunakan urutan:

1. `W2_SPEC_FREEZE.md`;
2. keputusan W2 yang tidak disupersede;
3. W3 architecture/security/database docs;
4. implementation terkini.

Konflik backfill pada `W2_DECISION_LOG.md` diselesaikan dengan keputusan freeze:
`published_at` dan public fields di-backfill manual bersama privacy review, bukan
otomatis dari `created_at`.

## Baseline

### Mobile

| Check | Result |
|---|---|
| Branch / HEAD | `main` / `db0e1ff` |
| Working tree | Dirty sesuai handoff; perubahan lama dipertahankan |
| TypeScript | 0 error |
| Lint | 0 error |
| Runtime/source changed by W3A | No |
| `audit/` and `remediation/` | Read-only; hash verified unchanged at final gate |

### Web

| Check | Baseline result |
|---|---|
| Branch | `main` |
| Commit / remote | Belum ada commit; tidak ada remote |
| Working tree | Seluruh foundation untracked, sesuai handoff |
| Lint | 0 error, 0 warning |
| TypeScript | 0 error |
| Tests | 8/8 passed before patch |
| Build | Success; 12 static pages, 2 dynamic routes |
| Production audit | 0 vulnerability |

## Project Structure Review

| Area | Kondisi | Risiko | Rekomendasi |
|---|---|---|---|
| `src/app` | Route canonical, aliases, layout, metadata, robots, and 404 are separated clearly | `loading.tsx`/`error.tsx` belum ada; placeholder sebelumnya indexable | Tambahkan loading/error bersama data fetch W4/W5; placeholder sudah di-noindex |
| `src/components/layout` | `Logo`, `SiteHeader`, `SiteFooter` reusable and Server Components | Active-route state dan target `#cara-kerja` belum final | Evolve composites in W4; jangan buat duplicate `Navbar`/`Footer` |
| `src/components/ui` | Hanya `SetupNotice`; tidak over-abstracted | Belum ada primitives final | Tambah hanya primitives yang dipakai W4 |
| `src/components/filters` | Empty barrel placeholder | Empty abstraction dan barrel tanpa consumer | Isi saat filter benar-benar dibuat atau hapus placeholder saat cleanup |
| `src/components/reports` | Empty barrel placeholder | Sama seperti filters | Hindari catch-all barrel ketika report modules mulai bertambah |
| `src/lib/public-data` | Validation, filter normalization, denylist, search safety terpisah | Error translation dan URL serialization belum ada | Tambah mapper/serializer teruji saat service diaktifkan |
| `src/lib/supabase` | Browser/server factories dan DB types terpisah | DB type menggambarkan proposal yang belum ada remote | Pertahankan unavailable service sebagai runtime truth |
| `src/services` | Boundary read-only kecil dan eksplisit | Belum ada fetch/cache/error mapper | Implement setelah SQL apply tests; dilarang fallback raw table |
| `src/types` | Frozen DTO/filter types centralized | Snake-case API names intentionally enter UI boundary | Map presentation names di component layer, jangan ubah wire contract |
| `src/config` | Empat public env values saja | Invalid site URL falls back ke localhost | Deployment gate wajib memvalidasi production origin |
| `database` | Proposal ordered and documented | High blockers; rollback/preflight incomplete | Jangan apply; lihat `W3A_SQL_REVIEW.md` |
| `docs` | Architecture/security/contract concise | Keputusan belum formal sebelum W3A | Delapan ADR sudah ditambahkan |
| `public` | Empty; favicon memakai App Router metadata file | Empty folder tidak memberi value | Technical debt kecil; isi hanya jika static asset dibutuhkan |

Tidak ada file source besar: file terbesar adalah `globals.css` (452 lines), masih
wajar sebagai foundation stylesheet. Tidak ditemukan circular import, `any`,
`as any`, `@ts-ignore`, `@ts-expect-error`, browser API di Server Component, atau
`use client` yang tidak perlu.

## Next.js App Router Review

Implementasi dikonfirmasi terhadap dokumentasi Next.js 16 yang terpasang dan
Context7 Next.js 16.2.x.

| Route / convention | Status | Notes |
|---|---|---|
| `/` | Pass with patch | Server Component; placeholder now inherits `noindex` |
| `/laporan` | Pass | Canonical Indonesian dashboard route; explicit noindex |
| `/laporan/[publicId]` | Pass | `params` is a Promise and is awaited; invalid ID calls `notFound()` |
| `/tentang` | Pass with patch | Server Component; placeholder noindex |
| `/privasi` | Pass with patch | Server Component; placeholder noindex |
| `/faq` | Pass with patch | Server Component; placeholder noindex |
| `/reports` | Pass | HTTP 308 to `/laporan`; no loop |
| `/reports/[id]` | Pass | HTTP 308 to encoded canonical detail path |
| `/about` | Pass | HTTP 308 to `/tentang` |
| `/privacy` | Pass | HTTP 308 to `/privasi` |
| `not-found` | Pass | Generic; no cached report content; Next injects noindex |
| `loading` | Deferred | Not needed while no async data UI exists; W4/W5 requirement |
| `error` | Deferred | Add generic retry boundary when remote data is activated |
| Metadata | Safe foundation | Static, no private fields; dynamic safe metadata deferred |
| Robots | Safe foundation | Search result route noindex; sitemap intentionally absent |

Runtime route smoke test returned expected `200`, `404`, and `308` responses.
Build did not make a remote request.

## Server and Browser Boundary

- Browser and server factories use only `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Guest auth session persistence, URL session detection, and refresh are off.
- There is no service-role/secret/password/JWT/admin credential client.
- There is no raw `reports`, profile, conversation, message, or notification
  query in web source.
- Environment errors name missing variables but do not echo values.
- Server client creation does not imply privilege.

> **Server Component + anon key tetap tunduk pada database permission dan RLS.**

## Public Contract Review

| Contract | Status | Mismatch | Risiko |
|---|---|---|---|
| `PublicReportListItem` | Pass after patch | None against frozen 13 fields | Remote mapping still unavailable by design |
| `PublicReportDetail` | Pass | Adds only optional max-4 related list items | Related query must exclude current report in W5 |
| `PublicReportFilters` | Pass / partial implementation | URL serializer not implemented | Share/back state is W4 requirement |
| `PublicReportPagination` | Pass | Offset execution and deterministic tie-breaker not implemented | Stable query required before data connection |
| Category enum | Pass | Exactly 7 frozen slugs | Admin-curated mapping still a DB/mobile prerequisite |
| Location enum | Pass | Exactly 6 frozen slugs | General label still requires moderation |
| Public status enum | Pass | `approved` / `resolved` only | Visibility integrity blocked by current write policy |
| Filter status enum | Pass | `active` / `resolved` | No filter intentionally means all visible per W2 freeze |
| Media enum | Contract pass | `blurred` has no operational pipeline | See media finding |
| Statistics | Pass | Strict four-field aggregate | Remote RPC not available |

Unknown response fields fail closed through strict Zod schemas. Unknown enum/date/
URL values become validation errors; W4 service mapping must translate them to a
generic public error rather than allow an uncaught UI crash. Date-only values use
`YYYY-MM-DD`; timestamps require an explicit ISO offset. Public ID is exactly 12
URL-safe characters and contains no user/database UUID.

## Filter and Pagination Review

- Defaults: page 1, page size 12, newest sort.
- Limits: page 100, page size 12–24, inclusive custom range 365 days.
- Relevance falls back to newest without a search query.
- Invalid enums, invalid dates, reversed ranges, and oversize values are rejected.
- Search is NFKC-normalized, trimmed, and whitespace-collapsed before PII checks.
- Offset pagination remains appropriate for the small campus MVP and numbered,
  shareable UX. No evidence supports changing the frozen decision.
- Deterministic sorting and URL serialization are not yet implemented and are W4
  requirements.

The W3A checklist statement that resolved reports should not mix without a filter
conflicts with the frozen taxonomy, where no status filter shows all visible
approved and resolved reports. The freeze wins; UI must distinguish resolved with
text/icon, not silently exclude it.

## Performance Foundation

| Classification | Item |
|---|---|
| Blocker | None for static W4 foundation |
| W4 requirement | Keep Client Components scoped to interactive search/menu; reserve image dimensions; use explicit fixture/data state; define cache only after real service |
| W4 requirement | Resolve Inter loading through a self-hosted or `next/font` strategy that does not make build depend on remote fetch |
| Later optimization | Measure real card/image bundle before adding lazy component splitting or virtualization |
| Later optimization | Revisit offset pagination only with demonstrated dataset/query cost |

There are currently zero Client Components, no browser-only API, no third-party
scripts, and no remote font/image fetch during build. The exact derivative bucket
is allowlisted in `next.config.ts`.

## Findings Summary

| ID | Severity | Area | Required Before W4 | Status |
|---|---|---|:---:|---|
| W3A-001 | High | Security / SQL | Yes | Open |
| W3A-002 | High | Architecture / SQL | Yes | Open |
| W3A-003 | Medium | SQL | Yes | Open |
| W3A-004 | Medium | Security / Contract | Yes | Closed |
| W3A-005 | Medium | Contract / Media | Yes | Closed |
| W3A-006 | Medium | Contract / Test | Yes | Closed |
| W3A-007 | Medium | SEO | Yes | Closed |
| W3A-008 | Medium | Security / Media | No | Open |
| W3A-009 | Medium | Security / Search | No | Open — W4/W5 requirement |
| W3A-010 | Low | Accessibility / Design | No | Open — W4 requirement |
| W3A-011 | Low | Architecture | No | Accepted debt |
| W3A-012 | Low | SEO / Configuration | No | Open — deployment gate |

## Architecture Findings

## W3A-011 — Empty Feature Scaffolding and Premature Barrels

**Severity:** Low  
**Area:** Architecture  
**Location:** `src/components/filters`, `src/components/reports`, `src/components/landing`, `src/lib/search`, `src/data`, `public`  
**Evidence:** Beberapa directory kosong; filters/reports hanya memiliki empty barrel.  
**Impact:** Noise kecil dan potensi catch-all barrel ketika feature bertambah.  
**Recommendation:** Jangan refactor sekarang. Isi/hapus saat feature pertama dibuat; prefer explicit imports untuk modules berisiko cycle.  
**Required Before W4:** No

## W3A-012 — Production Origin Can Silently Fall Back to Localhost

**Severity:** Low  
**Area:** Architecture / SEO  
**Location:** `src/config/public-env.ts`, `src/app/robots.ts`  
**Evidence:** Missing/invalid `NEXT_PUBLIC_SITE_URL` menghasilkan `http://localhost:3000`; baseline robots host menunjukkan origin tersebut.  
**Impact:** Deployment yang salah konfigurasi dapat menghasilkan host/canonical metadata yang salah.  
**Recommendation:** Pertahankan fallback untuk offline build, tetapi buat deployment validation yang fail-fast sebelum W6 production.  
**Required Before W4:** No

## W4 Entry Gate

**Failed** karena W3A-001 dan W3A-002 masih High/Open. Tidak ada High runtime
exposure pada web saat ini karena projection belum di-apply dan service tetap
melempar `PUBLIC_PROJECTION_NOT_APPLIED`.

Dengan izin user, W4 boleh dimulai terbatas pada primitives dan landing statis
tanpa remote data. Database apply dan data-connected UI tetap diblokir.
