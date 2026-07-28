# Cari.In Web

Public, read-only web surface untuk Cari.In — platform lost and found kampus UNU Yogyakarta. Repository ini terpisah dari sibling `cariin-mobile` dan memakai backend Supabase yang sama melalui dedicated public projection.

Sprint saat ini: **W4 — Design System Primitives & Static Landing Page**.

## Stack

- Next.js 16 App Router
- React 19
- TypeScript strict
- ESLint
- Plain CSS dengan design tokens W2
- `@supabase/supabase-js` menggunakan anon key saja
- Zod untuk runtime contract validation
- Vitest untuk contract dan negative tests
- npm sebagai package manager

Tailwind tidak digunakan karena belum menjadi keputusan final pada W2 freeze.

## Repository relation

```text
cariin/
├── cariin-mobile/  # aplikasi Expo existing + canonical planning docs
└── cariin-web/     # repository ini
```

Kedua repository tidak digabung menjadi monorepo. Web tidak mengimpor source mobile dan perubahan web tidak boleh mengubah runtime mobile.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Isi `.env.local` hanya dengan public-safe configuration. File tersebut sudah di-ignore oleh Git.

## Environment variables

| Variable | Purpose | Exposure |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase | Public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key untuk public read | Public, tetap dibatasi database |
| `NEXT_PUBLIC_MOBILE_APP_SCHEME` | Deep link mobile, default `cariin://` | Public |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin/metadata | Public |

Service-role key, database password, JWT secret, credential admin, dan password test user dilarang berada di repository atau runtime web ini.

## Scripts

```bash
npm run dev        # local development
npm run lint       # ESLint, zero-warning policy
npm run typecheck  # TypeScript noEmit
npm run test       # contract tests
npm run build      # production build
npm run check      # lint + typecheck + tests + build
```

## Architecture

```text
Browser / Next.js Server Component
            │ anon key only
            ▼
public.public_reports (allowlisted view)
            │ database-owned projection
            ▼
public.reports (private source; never queried by web)
```

Browser client dan server client sama-sama menggunakan anon key. Menjalankan query di Next.js server tidak menjadikannya privileged backend. Authorization tetap bergantung pada database grants, RLS untuk object yang relevan, dan public projection.

Detail desain ada di [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

Keputusan fondasi yang sudah diterima diformalkan di
[docs/adr/](docs/adr/). ADR mencatat keputusan W1–W3 yang benar-benar sudah
dibuat; bukan perubahan scope baru.

## Public data rules

- Web hanya boleh membaca `public.public_reports` dan aggregate RPC yang disetujui.
- Hanya status `approved` dan `resolved` dalam visibility window yang boleh muncul.
- Public response divalidasi dengan allowlist 13 field dan recursive denylist scan.
- Search hanya menyentuh title, public description, public category, dan general location yang sudah dimoderasi.
- Pagination default 12, maksimum 24 per halaman, maksimum halaman 100.
- Web tidak boleh fallback ke raw `reports`, bahkan saat projection belum tersedia.

Kontrak lengkap ada di [docs/PUBLIC_DATA_CONTRACT.md](docs/PUBLIC_DATA_CONTRACT.md).

## Security rules

- Tidak ada login guest, submission, claim, chat web, atau admin dashboard.
- Tidak ada akses public ke profiles, raw reports, conversations, messages, notifications, atau source media.
- Hidden media berarti tidak ada URL; blurred media harus derivative permanen, bukan CSS blur.
- Tidak ada payload/query mentah di log atau analytics.
- Error publik tidak menampilkan table name, project ref, SQL, atau stack trace.

Review lengkap ada di [docs/SECURITY.md](docs/SECURITY.md).

## Routes

Canonical W2 routes:

- `/`
- `/laporan`
- `/laporan/[publicId]`
- `/tentang`
- `/privasi`
- `/faq`

Alias scaffold `/reports`, `/about`, dan `/privacy` hanya melakukan permanent redirect ke route canonical berbahasa Indonesia.

Route `/` sekarang merupakan landing page statis final W4 dan secara eksplisit
`index, follow`. `/laporan`, detail laporan, serta halaman informasi yang masih
placeholder tetap `noindex, follow` sampai kontennya selesai dan public data gate
lulus.

## W4 design system and landing

Primitives tersedia di `src/components/ui/`: Button, Container, Section, Badge,
Input, SearchField, Card, EmptyState, dan typed inline Icon. Existing SiteHeader
dan SiteFooter dikembangkan, bukan diduplikasi. Server Components tetap menjadi
default; hanya SearchField dan SiteHeader memakai state/browser routing.

Landing mencakup hero, quick search, lost/found preview, how it works, honest
non-numeric statistics/capabilities, safety/privacy, FAQ preview, dan footer.
Preview report memakai fixture sintetis yang diberi label jelas dan hanya
di-import runtime oleh landing. Fixture tidak menjadi fallback service,
dashboard, detail, metadata, atau sumber statistik.

## Database proposal

SQL lokal berada di `database/` dan mencakup:

- additive public fields;
- allowlisted `public.public_reports` view;
- aggregate statistics RPC;
- search/filter indexes;
- least-privilege grants;
- read-only preflight dan rollback proposal.

**SQL proposal belum di-apply ke remote dan hasil W3A menyatakan proposal belum
layak apply.** Service data sengaja melempar
`PUBLIC_PROJECTION_NOT_APPLIED`. Dua High finding pada write/moderation boundary
harus diselesaikan melalui mobile/backend change set terpisah sebelum apply.
Detail: [W3A SQL Review](W3A_SQL_REVIEW.md).

## Current sprint status

W4 static exception sudah digunakan setelah izin user: reusable design
primitives dan landing page statis selesai tanpa remote public data. Baseline
accessibility, responsive, SEO, component, fixture, route, dan unavailable-
service tests ditambahkan. Detail implementasi ada di
[W4 Implementation Report](W4_IMPLEMENTATION_REPORT.md),
[W4 Accessibility Review](W4_ACCESSIBILITY_REVIEW.md), dan
[W4 Component Inventory](W4_COMPONENT_INVENTORY.md).

Formal database/data-connected gate tetap **Failed** selama W3A-001 dan W3A-002
High/Open. Database proposal belum layak apply dan service tetap melempar
`PUBLIC_PROJECTION_NOT_APPLIED`. Lihat
[W4 Database Boundary Review](W4_DATABASE_BOUNDARY_REVIEW.md).

## Out of scope

Guest authentication, guest submission, claim, web chat, admin web, verification workflow, scheduler, AI/OCR, image similarity, notification, multi-campus, reward, dan QR pickup.

## Build verification

Sebelum handoff, jalankan:

```bash
npm run lint
npx tsc --noEmit
npm run test
npm run build
```

Build W4 tidak mengambil data remote dan tetap berhasil tanpa `.env.local`.
Current suite: 4 files, 25/25 tests (12 existing + 13 W4).

## Database apply policy

Tidak ada SQL yang boleh dijalankan ke remote tanpa izin eksplisit user, impact review mobile, backup/rollback plan, dan negative security tests. `database/ROLLBACK.sql` juga tidak boleh dijalankan tanpa izin terpisah karena menghapus kolom proposal beserta data backfill.
