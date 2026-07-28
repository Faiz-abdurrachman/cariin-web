# Cari.In Web

Public, read-only web surface untuk Cari.In — platform lost and found kampus UNU Yogyakarta. Repository ini terpisah dari sibling `cariin-mobile` dan memakai backend Supabase yang sama melalui dedicated public projection.

Current implementation: **Web MVP read-only + local presentation live-sync bridge**.

## Stack

- Next.js 16 App Router
- React 19
- TypeScript strict
- ESLint
- Plain CSS dengan three-layer design tokens W4D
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
cariin_web_private.public_report_publications
            ▲ approval/resolve trigger
            │
public.reports (mobile source; never queried by web)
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

Route `/` adalah landing page publik. `/laporan` menyediakan search, filter,
sorting, pagination, responsive result states, dan strict public-view queries.
`/laporan/[publicId]` menyediakan detail, privacy reminder, mobile deep link,
dan related reports. Dashboard tetap `noindex, follow`; visible detail metadata
dibentuk dari DTO publik saja.

## W4D design system and landing

Primitives tersedia di `src/components/ui/`: Button, Container, Section, Badge,
Input, SearchField, Card, EmptyState, dan typed inline Icon. Existing SiteHeader
dan SiteFooter dikembangkan, bukan diduplikasi. Server Components tetap menjadi
default; client state dibatasi pada SearchField, SiteHeader, segmented report
preview, dan FAQ accordion.

Landing memakai direction **Quiet Campus Signal** dengan floating glass navbar,
Spotlight hero search, layered product visual, satu lost/found story section,
editorial timeline, immersive trust band, safety/privacy split, FAQ, closing CTA,
dan midnight footer. Strong glass dibatasi pada hero search dan hero device.
Preview report memakai fixture sintetis yang diberi label jelas dan hanya
di-import runtime oleh landing. Fixture tidak menjadi fallback service,
dashboard, detail, metadata, atau sumber statistik.

Aturan visual canonical ada di [WEB_DESIGN_SYSTEM.md](WEB_DESIGN_SYSTEM.md),
sedangkan behavior responsive/interaksi ada di
[WEB_UI_UX_SPEC.md](WEB_UI_UX_SPEC.md). Audit dan keputusan sprint ada di dokumen
`W4D_*` pada root repository.

## Database and live-sync candidate

SQL lokal berada di `database/`. Historical 001/002/003 tetap not-ready dan
tidak boleh di-apply. Package 004 yang baru mencakup:

- dedicated private approval snapshot;
- allowlisted `public.public_reports` view;
- aggregate statistics RPC;
- search/filter indexes;
- least-privilege grants;
- mobile-compatible transition guard/sync triggers;
- read-only preflight/verification dan rollback proposal.

**Tidak ada SQL yang sudah di-apply ke remote.** Package 004 adalah jalur
presentation-safe yang menjaga mobile source/RPC unchanged, menyembunyikan
description/photo/location rinci, dan mencegah owner source edit mengubah
snapshot publik. Ikuti [live-sync runbook](WEB_MVP_LIVE_SYNC_RUNBOOK.md).

## Current implementation status

Landing and complete read-only report browsing are implemented. The service
queries only `public.public_reports`, validates the strict DTO, and shows an
honest unavailable state while remote 004 is absent.

The local presentation bridge is implemented but the remote/data-connected gate
remains **Pending** until preflight, explicit apply permission, and post-apply
negative role verification succeed. Broader W3A/W4A production findings remain
separate from this narrow bridge.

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

Build tidak mengambil data remote dan tetap berhasil tanpa `.env.local`.

## Database apply policy

Tidak ada SQL yang boleh dijalankan ke remote tanpa izin eksplisit user, impact review mobile, backup/rollback plan, dan negative security tests. `database/ROLLBACK.sql` juga tidak boleh dijalankan tanpa izin terpisah karena menghapus kolom proposal beserta data backfill.
