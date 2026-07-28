# Architecture

Dokumen canonical produk berada di sibling `cariin-mobile`; keputusan W2 freeze selalu mengungguli proposal W1 yang lebih lama.

## Runtime boundary

```text
Public browser
├── static/server-rendered pages
├── client interaction (W4)
└── browser Supabase client (anon)
             │
Next.js server components
└── server Supabase client (anon, not privileged)
             │
             ▼
public.public_reports + get_public_stats()
             │ allowlist only
             ▼
private operational tables and source media
```

Server placement is not an authorization mechanism. Both Supabase factories use the same `NEXT_PUBLIC_SUPABASE_ANON_KEY`; the database remains the security boundary.

## Project structure

```text
src/
├── app/                 # App Router pages, metadata, robots, 404
├── components/          # layout + W4 component slots
├── config/              # public environment and site config
├── lib/
│   ├── constants/       # frozen enums/defaults
│   ├── public-data/     # Zod allowlist, filters, denylist
│   ├── supabase/        # browser/server anon clients + DB types
│   └── utils/
├── services/            # explicit projection-not-applied boundary
└── types/               # public DTO and filter contracts
```

## Rendering and routes

- Landing and information pages are Server Components.
- Dashboard controls become Client Components only when implemented in W4.
- Dynamic params are awaited as required by Next.js 16.
- Canonical routes are `/laporan`, `/tentang`, and `/privasi` per W2 freeze.
- English scaffold routes redirect permanently and do not form a second IA.
- W3 pages never fetch remote data, so build output is independent of Supabase availability.

## Data access state

`getPublicReports()` and `getPublicReportDetail()` exist with final return types, validate their inputs, and deliberately throw `PublicProjectionUnavailableError`. They must not be replaced with a raw `reports` query. A real implementation is unlocked only after SQL review/apply and contract tests against the deployed view.

## Styling

Plain CSS variables implement the W2 colors, typography stack, spacing, radius, surface, focus, and container baseline. Tailwind was removed because it was not frozen as a final W2 choice. W3 uses a restrained professional placeholder rather than landing/dashboard UI implementation.

## Package manager and Git

- Package manager: npm, aligned with mobile.
- Repository: standalone Git repository on `main`.
- No remote and no commit are created by W3.
