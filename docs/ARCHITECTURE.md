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
cariin_web_private.public_report_publications
             ▲ approval/resolve trigger
             │
public.reports (mobile source; never queried by web)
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
├── services/            # validated public projection queries
└── types/               # public DTO and filter contracts
```

## Rendering and routes

- Landing and information pages are Server Components.
- Dashboard controls become Client Components only when implemented in W4.
- Dynamic params are awaited as required by Next.js 16.
- Canonical routes are `/laporan`, `/tentang`, and `/privasi` per W2 freeze.
- English scaffold routes redirect permanently and do not form a second IA.
- Dashboard/detail are dynamic and fail closed when Supabase or the projection
  is unavailable; production build remains independent of remote availability.

## Data access state

`getPublicReports()` and `getPublicReportDetail()` query only the final view,
validate every response, and translate missing configuration/view/grants into
`PublicProjectionUnavailableError`. They never fall back to raw `reports` or
landing fixtures.

ADR-009 adds a local, not-yet-applied presentation bridge. Existing/future
approved mobile rows are reduced to a private immutable snapshot; the view
projects that snapshot. Owner source edits therefore cannot silently rewrite an
anonymous publication. Description/source media stay excluded.

## Styling

Plain CSS variables implement the W2 colors, typography stack, spacing, radius, surface, focus, and container baseline. Tailwind was removed because it was not frozen as a final W2 choice. W3 uses a restrained professional placeholder rather than landing/dashboard UI implementation.

## Package manager and Git

- Package manager: npm, aligned with mobile.
- Repository: standalone Git repository on `main`.
- No remote and no commit are created by W3.
