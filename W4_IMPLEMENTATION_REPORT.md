# W4 Implementation Report — Cari.In Web

> Tanggal: 28 Juli 2026  
> Sprint: W4 — Design System Primitives & Static Landing Page  
> Public projection: **NOT APPLIED**  
> Remote data/SQL: **NOT USED / NOT CHANGED**

## Scope delivered

W4 mengimplementasikan primitives reusable dan landing page statis pada `/`.
Pekerjaan tidak mengaktifkan public projection, tidak melakukan fetch remote,
tidak mengubah proposal SQL, dan tidak mengubah repository mobile.

## Baseline before implementation

| Check | Result |
|---|---|
| Web branch / remote | `main` / no remote |
| Web working tree | Foundation untracked, dipertahankan |
| Web lint | 0 error, 0 warning |
| Web TypeScript | 0 error |
| Web tests | 2 files, 12/12 passed |
| Web build | Passed |
| Production audit | 0 vulnerability |
| Mobile branch / HEAD | `main` / `db0e1ff` |
| Mobile TypeScript / lint | 0 error / 0 error |

## Components implemented

- `Button`: primary, secondary, ghost; native button and internal/external link
  semantics; disabled state; 44px minimum target.
- `Container`: centered 1200px layout with 16/24/32px responsive gutters.
- `Section`: semantic section, heading/supporting copy, action slot, spacing and
  surface tones.
- `Badge`: generic semantic tone plus frozen report type/status mappings.
- `Input`: visible label, description, error, `aria-describedby`,
  `aria-errormessage`, disabled and invalid states.
- `SearchField`: normalized and validated client navigation to `/laporan?q=...`;
  blank searches route to `/laporan`; no remote fetch.
- `Card`: optional article semantics, media/body/footer slots, safe title link,
  and focus-within state without nested interactive controls.
- `EmptyState`: reusable friendly unavailable/zero-result presentation.
- `SiteHeader`: active navigation, `aria-current`, accessible non-modal mobile
  menu, Escape close, focus restoration, and mobile app CTA.
- `SiteFooter`: brand, navigation, FAQ/privacy, app CTA, and privacy reminder.

## Landing page

The finalized static landing contains:

1. Header and hero with three honest calls to action.
2. Quick Search using the existing search contract utilities.
3. Lost and found preview sections using explicit local demo fixtures.
4. Four-step How Cari.In Works flow.
5. Statistics section represented as capability statements without fabricated
   counts.
6. Safety and privacy explanation.
7. Five-question FAQ preview.
8. Footer with app, navigation, FAQ, and privacy links.

## Fixture strategy

`src/fixtures/public-reports.ts` contains four synthetic rows that satisfy the
frozen 13-field DTO. All photo treatments are `hidden`, every photo URL is null,
and no identity/contact/location-detail field exists. Runtime import is limited
to the landing page; tests may inspect the fixture for regression protection.

The fixture is visibly labelled `Contoh tampilan · data demo, bukan laporan
langsung`. Preview cards do not link to fake detail data. The production service
continues to throw `PUBLIC_PROJECTION_NOT_APPLIED`; there is no automatic fixture
fallback.

## Testing

- Previous: 12 tests.
- Added: 13 focused component, navigation, search, fixture, landing, metadata,
  and unavailable-service tests.
- Total: 25 tests across 4 files.
- Browser checks cover the responsive shell, mobile menu Escape/focus behavior,
  search routing, heading landmarks, and route presentation.

## Security boundary

- No service-role/secret client or new credential.
- No query to raw reports, profiles, conversations, messages, or notifications.
- No remote fetch, SQL, bucket, RLS, grant, or migration operation.
- No unsafe HTML, third-party script, analytics, cookie, or tracking surface.
- Landing fixture contains no sensitive image or PII.
- W3A-001 and W3A-002 remain open and unchanged.

## Verification status

| Check | Final result |
|---|---|
| `npm run lint` | PASS — 0 error, 0 warning |
| `npx tsc --noEmit` | PASS — 0 error |
| `npm test` | PASS — 4 files, 25/25 tests |
| `npm run build` | PASS — 12 static pages, 2 dynamic routes |
| `npm audit --omit=dev` | PASS — 0 vulnerability |
| Landing route | 200; index/follow; canonical and safe Open Graph present |
| Dashboard/unavailable route | 200; noindex/follow |
| Invalid/not-found route | 404 |
| English route aliases | 308 to canonical Indonesian routes |
| Mobile TypeScript / lint | PASS / PASS |

Browser review covered 320, 375, 768, 1024, and 1440px. Search submission,
mobile menu open/Escape/focus restoration, active navigation, and responsive
landmarks were exercised against the running Next.js app. The implementation
remains offline-build-safe without `.env.local`.

Mobile `audit/` and `remediation/` hashes match the recorded W4 baseline. Mobile
branch, HEAD, source/runtime working tree, and existing uncommitted changes are
unchanged.
