# Cari.In Web Design System

## Brand Character

Cari.In Web harus terasa calm, clear, protective, dan human. Visual memakai **Quiet Campus Signal**: warm neutral base, blue untuk primary action, teal untuk found/safe, orange untuk lost/attention, green untuk resolved, dan navy untuk trust.

## Source of Truth

- Runtime tokens dan component styles: `src/app/globals.css`
- Sprint rationale dan glass budget: `W4D_DESIGN_SYSTEM_UPDATE.md`
- UI behavior: `WEB_UI_UX_SPEC.md`

## Core Rules

1. Gunakan primitive → semantic → component tokens; raw color baru tidak boleh masuk ke component tanpa alasan terdokumentasi.
2. Strong glass maksimum dua focal areas per page.
3. Jangan gunakan glass pada long list, semua card, atau background polos tanpa visible atmosphere.
4. Setiap interactive target minimum 44 px dan memiliki visible focus state.
5. Gunakan satu outline SVG icon family; emoji bukan structural icon.
6. Section harus memperoleh hierarchy dari spacing, composition, dan type—bukan selalu card.
7. Body copy ideal 45–65 karakter per baris; heading boleh editorial tetapi tidak mengorbankan mobile wrapping.
8. Motion memakai transform/opacity, 180–420 ms, dan wajib menghormati reduced motion.
9. Opaque fallback wajib ada sebelum progressive `backdrop-filter` enhancement.
10. Dark mode membutuhkan audit terpisah; jangan mengaktifkan hanya dengan membalik token.

## Stable Scales

- Radius: 10 / 16 / 24 / 32 / capsule.
- Spacing: 4 px base dengan steps 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96.
- Elevation: small 2/8, medium 14/38, floating 28/84.
- Container: maksimum 1240 px.
- Typeface: Plus Jakarta Sans variable; satu keluarga utama.

## Semantic Color Use

- `--color-brand`: marker/focus, bukan selalu button fill.
- `--color-brand-strong`: accessible action fill dan text link.
- `--color-found`: found/safe marker.
- `--color-lost`: lost/attention marker.
- `--color-success`: resolved confirmation.
- `--color-text-primary`/`secondary`: hierarchy; jangan memakai opacity text arbitrer.
- `--color-border-subtle`: separation terakhir, bukan default grouping mechanism.

## Component Baseline

- Header: floating capsule; desktop navigation + one app CTA; compact mobile sheet.
- Button: one primary action per context; secondary visually subordinate; stable press scale.
- Search: visible or screen-reader-preserved label, helper/privacy guidance, one submit action.
- Report card: large visual field, one type badge, readable title/description, Location/Date/Category only.
- FAQ: button with `aria-expanded` and named controlled region; one grouped container.
- Footer: large brand close, short navigation, privacy reminder; avoid four-column utility sitemap.
